import os
import google.generativeai as genai
from app.core.config import get_settings
from app.core.logger import logger
from app.db.database import get_session, save_chat_message

settings = get_settings()

class ChatbotService:
    def __init__(self):
        # Configure Gemini API
        api_key = settings.GOOGLE_API_KEY or os.getenv("GOOGLE_API_KEY")
        if api_key:
            genai.configure(api_key=api_key)
            self.model = genai.GenerativeModel("gemini-1.5-flash")
            self.api_available = True
            logger.info("Google Gemini model initialized successfully for chatbot.")
        else:
            self.api_available = False
            logger.warning("GOOGLE_API_KEY not found in config or env. Chatbot will run in fallback rule mode.")
            
        # Load system prompts
        self.system_instructions = self._load_system_prompts()

    def _load_system_prompts(self) -> str:
        """
        Load custom therapy guidelines from prompts files.
        """
        current_dir = os.path.dirname(os.path.abspath(__file__))
        paths_to_check = [
            os.path.join(current_dir, "..", "models", "prompts", "therapy_prompts.txt"),
            os.path.join(current_dir, "..", "..", "..", "models", "chatbot", "prompts", "therapy_prompts.txt"),
            os.path.join(current_dir, "..", "models", "therapy_prompts.txt")
        ]
        
        for p in paths_to_check:
            if os.path.exists(p):
                try:
                    with open(p, "r", encoding="utf-8") as f:
                        logger.info(f"Loaded system prompts from: {p}")
                        return f.read().strip()
                except Exception as e:
                    logger.error(f"Error reading prompt file {p}: {e}")
                    
        # Fallback system instructions
        return (
            "You are a compassionate, supportive, and professional virtual therapist.\n"
            "Guidelines:\n"
            "- Be empathetic, gentle, and keep your responses relatively brief (1-3 sentences).\n"
            "- For mild depression: suggest mindfulness breathing exercises and relaxing music.\n"
            "- For moderate depression: suggest guided meditation and CBT journaling prompts.\n"
            "- For severe depression: guide them gently and provide crisis line information (988).\n"
            "- Never make medical or clinical diagnoses."
        )

    def _check_crisis(self, message: str) -> bool:
        """
        Verify if user message contains indicators of emergency or self-harm.
        """
        crisis_words = [
            "suicide", "kill myself", "want to die", "ending my life", "end it all",
            "hurt myself", "cut myself", "self-harm", "hanging myself", "overdose"
        ]
        msg_lower = message.lower()
        return any(word in msg_lower for word in crisis_words)

    async def chat(self, session_id: str, message: str, depression_level: str, context: dict) -> dict:
        """
        Processes a chat message. Loads conversation history, detects crisis triggers,
        sends a context-aware prompt to Gemini, and updates history.
        """
        logger.info(f"[CHATBOT] Session: {session_id} | User message: {message}")
        
        # 1. Check for crisis safety triggers first
        if self._check_crisis(message):
            crisis_response = (
                "I hear how much pain you're in right now, and I want you to be safe. "
                "Please know that you are not alone, and there is support available. "
                "I strongly urge you to reach out to a crisis counselor immediately: "
                "Call or text 988 (National Suicide Prevention Lifeline) or text HOME to 741741. "
                "These resources are free, confidential, and available 24/7. "
                "If you are in immediate physical danger, please call emergency services (911)."
            )
            save_chat_message(session_id, "user", message)
            save_chat_message(session_id, "assistant", crisis_response)
            
            return {
                "response": crisis_response,
                "is_crisis": True,
                "suggested_actions": ["Call Crisis Lifeline 988", "Contact a professional therapist"]
            }

        # 2. Retrieve past session context & history
        session = get_session(session_id)
        chat_history = []
        if session and "chat_history" in session:
            chat_history = session["chat_history"]
            
        # 3. Assemble prompt for Gemini
        prompt_parts = []
        prompt_parts.append(self.system_instructions)
        prompt_parts.append("\n==========================================")
        prompt_parts.append(f"Current User Context: Fused Depression Level is {depression_level or 'Mild'}.")
        if context:
            phq_total = context.get("phq9_total")
            if phq_total is not None:
                prompt_parts.append(f"User PHQ-9 questionnaire total score: {phq_total}/27.")
        prompt_parts.append("==========================================\n")
        
        # Include last 8 conversation turns as context memory
        recent_history = chat_history[-8:]
        for turn in recent_history:
            role_label = "User" if turn["role"] == "user" else "Therapist"
            prompt_parts.append(f"{role_label}: {turn['content']}")
            
        prompt_parts.append(f"User: {message}")
        prompt_parts.append("Therapist:")
        
        full_prompt = "\n".join(prompt_parts)
        
        # 4. Invoke Gemini API
        response_text = ""
        if self.api_available:
            try:
                response = self.model.generate_content(full_prompt)
                response_text = response.text.strip()
            except Exception as e:
                logger.error(f"Error calling Gemini API: {e}")
                
        # Fallback response generator if API failed or key is missing
        if not response_text:
            response_text = self._generate_rule_fallback_response(message, depression_level)
            
        # 5. Save turn history to DB
        save_chat_message(session_id, "user", message)
        save_chat_message(session_id, "assistant", response_text)
        
        # 6. Determine dynamic suggestions
        suggested_actions = self._get_suggestions_for_level(depression_level)
        
        return {
            "response": response_text,
            "is_crisis": False,
            "suggested_actions": suggested_actions
        }

    def _generate_rule_fallback_response(self, message: str, level: str) -> str:
        """
        Empathetic fallback replies when Gemini API key is missing/inactive.
        """
        msg_lower = message.lower()
        if "sad" in msg_lower or "depressed" in msg_lower or "low" in msg_lower:
            return "I'm really sorry you're feeling low. It takes a lot of strength to talk about it. Can you share what has been weighing on your mind?"
        if "anxious" in msg_lower or "scared" in msg_lower or "worry" in msg_lower:
            return "Feeling anxious can be very overwhelming. Take a deep, slow breath. I am right here with you. What do you think is triggering this feeling?"
        if "sleep" in msg_lower or "tired" in msg_lower:
            return "It sounds like you're exhausted, and sleep troubles can make everything feel much harder. Try to rest your eyes and relax your body. What has been making rest difficult?"
        
        # Default level-based fallbacks
        level_greetings = {
            "None": "I'm glad to check in with you. It seems you're holding up well. Is there any particular reflection or self-care habit you want to discuss?",
            "Mild": "I hear you, and I'm here to support you. Sometimes taking a moment to step back and focus on small comforts can help. What's on your mind today?",
            "Moderate": "I'm so glad you decided to share this with me. It sounds like you are carrying a lot right now. Let's take it one step at a time.",
            "Severe": "Thank you for sharing this with me. I know things feel incredibly heavy right now. Please tell me more, and remember I am here to help you find supportive steps."
        }
        return level_greetings.get(level, level_greetings["Mild"])

    def _get_suggestions_for_level(self, level: str) -> list:
        """
        Get action suggestions to match depression level.
        """
        if level == "None":
            return ["Practice a gratitude check", "Plan a workout", "Chat about mindfulness"]
        elif level == "Mild":
            return ["Start a 5-min breathing pause", "Calming music track", "Go for a short walk"]
        elif level == "Moderate":
            return ["Guided CBT journal entry", "Try body scan meditation", "Listen to relaxation music"]
        else: # Severe
            return ["View crisis hotline details", "Find professional therapist info", "Do a gentle breathing pause"]
