from mistralai.client import Mistral
import os

def test_voices():
    api_key = os.getenv('MISTRAL_API_KEY')
    if not api_key:
        print("MISTRAL_API_KEY not found")
        return
        
    client = Mistral(api_key=api_key)
    # Common Mistral TTS voice IDs
    voices = ['azure', 'sophie', 'clara', 'marvin', 'leon', 'june']
    
    for v in voices:
        try:
            print(f"Testing voice: {v}...")
            # Use synchronous call for testing
            client.audio.speech.complete(
                model="voxtral-mini-tts-latest",
                input="Bonjour, je suis votre coach Gym Tracker.",
                voice_id=v
            )
            print(f"SUCCESS: {v} works!")
            return v
        except Exception as e:
            print(f"FAIL {v}: {e}")
            
    print("No valid voice found among the list.")
    return None

if __name__ == "__main__":
    test_voices()
