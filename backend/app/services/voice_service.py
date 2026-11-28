import google.generativeai as genai
import base64
import os

genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

class VoiceService:

    async def speech_to_text(self, audio_bytes):
        audio_b64 = base64.b64encode(audio_bytes).decode()
        response = genai.GenerativeModel("gemini-1.5-pro").generate_content(
            [{"mime_type": "audio/wav", "data": audio_b64}]
        )
        return {"text": response.text}

    async def text_to_speech(self, text):
        audio = genai.generate_speech(text)
        return {"audio_base64": audio}
