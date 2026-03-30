import os
import asyncio
from PyPDF2 import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from mistralai.client import Mistral
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from database.models import Base, DocumentChunk
from database.config import DATABASE_URL

MISTRAL_API_KEY = os.getenv("MISTRAL_API_KEY", "")
KNOWLEDGE_DIR = "knowledge"

async def ingest_pdfs():
    if not MISTRAL_API_KEY:
        print("Erreur: MISTRAL_API_KEY non configurée.")
        return

    client = Mistral(api_key=MISTRAL_API_KEY)
    
    # Database setup
    engine = create_async_engine(DATABASE_URL)
    async_session = sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)
    
    async with engine.begin() as conn:
        # Enable pgvector extension
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
        # Create tables if not exist
        await conn.run_sync(Base.metadata.create_all)

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=100,
        length_function=len,
    )

    for filename in os.listdir(KNOWLEDGE_DIR):
        if filename.endswith(".pdf"):
            # Check if already ingested
            async with async_session() as session:
                from sqlalchemy import select
                check_stmt = select(DocumentChunk).where(DocumentChunk.filename == filename).limit(1)
                existing = await session.execute(check_stmt)
                if existing.scalars().first():
                    print(f"Saut de {filename} (déjà ingéré).")
                    continue

            print(f"Traitement de {filename}...")
            path = os.path.join(KNOWLEDGE_DIR, filename)
            reader = PdfReader(path)
            
            for i, page in enumerate(reader.pages):
                raw_text = page.extract_text()
                chunks = text_splitter.split_text(raw_text)
                
                if not chunks:
                    continue

                # Generate embeddings for chunks
                try:
                    print(f"  Page {i+1} : Génération de {len(chunks)} embeddings...")
                    resp = await client.embeddings.create_async(
                        model="mistral-embed",
                        inputs=chunks
                    )
                    
                    async with async_session() as session:
                        for j, chunk_text in enumerate(chunks):
                            new_chunk = DocumentChunk(
                                content=chunk_text,
                                filename=filename,
                                page=i + 1,
                                embedding=resp.data[j].embedding
                            )
                            session.add(new_chunk)
                        await session.commit()
                        print(f"  Page {i+1} : OK.")
                    
                    # Pause pour éviter Rate Limit 429
                    await asyncio.sleep(1)
                        
                except Exception as e:
                    print(f"  Erreur sur page {i+1} : {e}")
                    await asyncio.sleep(2) # Pause plus longue en cas d'erreur

    print("Ingestion terminée.")

if __name__ == "__main__":
    asyncio.run(ingest_pdfs())
