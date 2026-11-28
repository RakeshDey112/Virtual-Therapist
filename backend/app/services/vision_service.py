import base64
import google.generativeai as genai
import os

genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

class VisionService:

    async def describe_image(self, image_bytes):
        img_b64 = base64.b64encode(image_bytes).decode()

        response = genai.GenerativeModel("gemini-1.5-pro").generate_content(
            [
                {"mime_type": "image/jpeg", "data": img_b64},
                "Describe the image and identify emotional cues."
            ]
        )

        return {"description": response.text}
