import os
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from database.config import get_db
from database.models import User, Exercise as DBExercise, Workout as DBWorkout, Set as DBSet, DocumentChunk
from schemas import UserCreate, User as UserSchema, Token, Exercise, ExerciseCreate, Workout, WorkoutCreate, Set, SetCreate
from auth import get_password_hash, verify_password, create_access_token, get_current_user
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Gym Tracker API", description="Backend for the Gym Tracking App")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Clé API Mistral à configurer dans l'environnement ou docker-compose (ex: MISTRAL_API_KEY=xxx)
MISTRAL_API_KEY = os.getenv("MISTRAL_API_KEY", "")
from mistralai.client import Mistral
client = Mistral(api_key=MISTRAL_API_KEY) if MISTRAL_API_KEY else None

# Schémas de validation (Pydantic)
class ExerciseDetail(BaseModel):
    name: str
    reps: int
    weight: float

class WorkoutAnalysisRequest(BaseModel):
    exercises: List[ExerciseDetail]

class TTSRequest(BaseModel):
    text: str

class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str

class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []

async def get_relevant_context(query: str, db: AsyncSession, top_k: int = 3) -> str:
    """Recherche sémantique dans les documents ingérés par RAG."""
    if not client:
        return ""
    
    try:
        # 1. Vectorisation de la requête
        resp = await client.embeddings.create_async(
            model="mistral-embed",
            inputs=[query]
        )
        query_vector = resp.data[0].embedding
        
        # 2. Recherche par similarité cosinus avec pgvector (distance L2 ou Cosine)
        # On utilise <-> pour L2 distance dans pgvector
        stmt = select(DocumentChunk).order_by(DocumentChunk.embedding.l2_distance(query_vector)).limit(top_k)
        result = await db.execute(stmt)
        chunks = result.scalars().all()
        
        if not chunks:
            return ""
        
        context = "\n---\n".join([f"[Source: {c.filename}] {c.content}" for c in chunks])
        return f"\nVoici des informations extraites de ta base de connaissances :\n{context}\n"
        
    except Exception as e:
        print(f"Erreur RAG: {e}")
        return ""

@app.get("/")
async def root():
    return {"message": "Welcome to the Gym Tracker API"}

@app.post("/api/users/register", response_model=UserSchema)
async def register(user: UserCreate, db: AsyncSession = Depends(get_db)):
    stmt = select(User).where(User.email == user.email)
    result = await db.execute(stmt)
    db_user = result.scalars().first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    hashed_password = get_password_hash(user.password)
    new_user = User(email=user.email, name=user.name, hashed_password=hashed_password)
    
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    return new_user

@app.post("/api/users/token", response_model=Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: AsyncSession = Depends(get_db)):
    stmt = select(User).where(User.email == form_data.username)
    result = await db.execute(stmt)
    user = result.scalars().first()
    
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/users/me", response_model=UserSchema)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user

@app.get("/api/exercises", response_model=List[Exercise])
async def get_exercises(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(DBExercise))
    return result.scalars().all()

@app.post("/api/exercises", response_model=Exercise)
async def create_exercise(exercise: ExerciseCreate, db: AsyncSession = Depends(get_db)):
    db_ex = DBExercise(name=exercise.name, target_muscle=exercise.target_muscle)
    db.add(db_ex)
    await db.commit()
    await db.refresh(db_ex)
    return db_ex

@app.get("/api/workouts/me", response_model=List[Workout])
async def get_my_workouts(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    stmt = select(DBWorkout).where(DBWorkout.user_id == current_user.id).options(selectinload(DBWorkout.sets))
    result = await db.execute(stmt)
    return result.scalars().unique().all()

@app.post("/api/workouts", response_model=Workout)
async def create_workout(workout: WorkoutCreate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    db_workout = DBWorkout(date=workout.date, user_id=current_user.id)
    db.add(db_workout)
    await db.commit()
    
    # Reload with selectin load to prevent MissingGreenlet in Pydantic serialization
    stmt = select(DBWorkout).where(DBWorkout.id == db_workout.id).options(selectinload(DBWorkout.sets))
    res = await db.execute(stmt)
    return res.scalars().first()

@app.post("/api/workouts/{workout_id}/sets", response_model=Set)
async def add_set_to_workout(workout_id: int, set_data: SetCreate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    stmt = select(DBWorkout).where(DBWorkout.id == workout_id, DBWorkout.user_id == current_user.id)
    res = await db.execute(stmt)
    if not res.scalars().first():
        raise HTTPException(status_code=404, detail="Workout not found")
        
    db_set = DBSet(reps=set_data.reps, weight=set_data.weight, exercise_id=set_data.exercise_id, workout_id=workout_id)
    db.add(db_set)
    await db.commit()
    await db.refresh(db_set)
    return db_set

@app.delete("/api/workouts/{workout_id}")
async def delete_workout(workout_id: int, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    stmt = select(DBWorkout).where(DBWorkout.id == workout_id, DBWorkout.user_id == current_user.id).options(selectinload(DBWorkout.sets))
    res = await db.execute(stmt)
    db_workout = res.scalars().first()
    if not db_workout:
        raise HTTPException(status_code=404, detail="Workout not found")
        
    for subset in db_workout.sets:
        await db.delete(subset)
    await db.delete(db_workout)
    await db.commit()
    return {"status": "success"}

@app.post("/analyze-workout")
async def analyze_workout(request: WorkoutAnalysisRequest, db: AsyncSession = Depends(get_db)):
    """
    Analyse une séance avec le modèle Mistral Large en utilisant le contexte RAG.
    """
    if not client:
        raise HTTPException(status_code=500, detail="Mistral client non configuré.")
    
    workout_summary = "\n".join(
        [f"- {ex.name} : {ex.reps} reps à {ex.weight}kg" for ex in request.exercises]
    )
    
    # Recherche sémantique pour du contexte complémentaire
    context = await get_relevant_context(workout_summary, db)
    
    system_prompt = (
        "Tu es un coach expert en musculation et de la santé humaine (biomécanique, hypertrophie). "
        "Ton objectif est d'analyser la séance d'entraînement de l'utilisateur, "
        "d'évaluer les volumes, l'intensité de(s) exercice(s) renseigné(s), et de "
        "fournir des conseils d'optimisation et de progression (surcharge progressive, récupération, posture). "
        "Utilise le contexte fourni si il est pertinent pour justifier tes conseils basés sur la documentation officielle.\n"
        f"{context}\n"
        "Reste encourageant, concis (utilise des tirets) et très professionnel."
    )
    
    user_prompt = f"Voici ma séance d'aujourd'hui :\n{workout_summary}\n\nDes conseils ?"
    
    try:
        response = await client.chat.complete_async(
            model="mistral-large-latest",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ]
        )
        return {"analysis": response.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur API Mistral : {str(e)}")

@app.post("/api/ai/tts")
async def get_ai_voice(request: TTSRequest):
    """Génère de l'audio à partir d'un texte avec Mistral Voxtral."""
    if not client:
        raise HTTPException(status_code=500, detail="Mistral client non configuré.")
    
    try:
        import base64
        from io import BytesIO
        from fastapi.responses import StreamingResponse
        
        # Using voxtral-mini-tts-latest
        response = await client.audio.speech.complete_async(
            model="voxtral-mini-tts-latest",
            input=request.text,
            voice_id="c69964a6-ab8b-4f8a-9465-ec0925096ec8",
            response_format="mp3"
        )
        
        # Décodage des données audio base64 renvoyées par le SDK
        audio_bytes = base64.b64decode(response.audio_data)
        return StreamingResponse(BytesIO(audio_bytes), media_type="audio/mpeg")
    except Exception as e:
        print(f"DEBUG TTS ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erreur Voxtral : {str(e)}")

@app.post("/api/ai/chat")
async def chat_with_coach(request: ChatRequest, db: AsyncSession = Depends(get_db)):
    """Chat conversationnel avec le coach IA Mistral + RAG."""
    if not client:
        raise HTTPException(status_code=500, detail="Mistral client non configuré.")
    
    # Recherche de contexte RAG
    context = await get_relevant_context(request.message, db)
    
    system_prompt = (
        "Tu es un coach expert en musculation, nutrition sportive et santé (biomécanique, hypertrophie, récupération). "
        "Tu réponds toujours en français. Tu es encourageant, professionnel et concis. "
        "Tu utilises des emojis pour rendre la conversation conviviale. "
        "Si l'utilisateur te pose une question hors sujet, ramène-le gentiment vers le sport et la santé. "
        "Utilise le contexte documentaire fourni si pertinent pour justifier tes conseils.\n"
        f"{context}"
    )
    
    # Construire l'historique de messages
    messages = [{"role": "system", "content": system_prompt}]
    for msg in request.history[-10:]:  # Garder les 10 derniers messages max
        messages.append({"role": msg.role, "content": msg.content})
    messages.append({"role": "user", "content": request.message})
    
    try:
        response = await client.chat.complete_async(
            model="mistral-large-latest",
            messages=messages
        )
        reply = response.choices[0].message.content
        return {"reply": reply}
    except Exception as e:
        print(f"DEBUG CHAT ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erreur Mistral Chat : {str(e)}")

