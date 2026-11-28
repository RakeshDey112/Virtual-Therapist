from pymongo import MongoClient
import os
from app.core.config import get_settings
from app.core.logger import logger

settings = get_settings()

# Read from settings or direct env with fallbacks to match .env keys
MONGO_URI = os.environ.get("MONGO_URI") or os.environ.get("MONGO_URL") or settings.MONGO_URI
DB_NAME = os.environ.get("DB_NAME") or os.environ.get("MONGO_DB") or settings.DATABASE_NAME

client = None
db = None
use_in_memory_fallback = False
in_memory_sessions = {}

def init_db():
    global client, db, use_in_memory_fallback
    try:
        logger.info(f"Attempting to connect to MongoDB URI: {MONGO_URI} (Timeout: 2s)")
        # Set short timeouts to prevent server startup hang if DB is offline/blocked
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000, connectTimeoutMS=2000)
        db = client[DB_NAME]
        # Trigger quick connection ping
        client.admin.command('ping')
        
        # Create session index
        db.sessions.create_index("session_id", unique=True)
        logger.info("Successfully connected to MongoDB.")
        use_in_memory_fallback = False
    except Exception as e:
        logger.error(f"MongoDB connection failed: {e}. Falling back to in-memory session storage.")
        use_in_memory_fallback = True

def save_session(session_doc: dict):
    if use_in_memory_fallback:
        session_id = session_doc.get("session_id")
        in_memory_sessions[session_id] = session_doc
        return True
    return db.sessions.insert_one(session_doc)

def get_session(session_id: str):
    if use_in_memory_fallback:
        return in_memory_sessions.get(session_id)
    return db.sessions.find_one({"session_id": session_id})

def update_session_answers(session_id: str, question_id: int, answer: int, emotion_data: dict):
    """
    Append an answer and emotion vector to the session's answers list.
    """
    if emotion_data is None:
        emotion_data = {}
        
    answer_doc = {
        "question_id": question_id,
        "answer": answer,
        "emotions": emotion_data.get("emotions", {}),
        "dominant_emotion": emotion_data.get("dominant", "Neutral")
    }
    
    # Store token format as expected by frontend
    token_doc = {
        "question_id": question_id,
        "phq9_score": answer,
        "emotion_embedding": emotion_data.get("embedding", []),
        "au_vector": emotion_data.get("au_vector", []),
        "emotions": emotion_data.get("emotions", {})
    }
    
    if use_in_memory_fallback:
        if session_id not in in_memory_sessions:
            in_memory_sessions[session_id] = {
                "session_id": session_id,
                "answers": [],
                "tokens": [],
                "chat_history": [],
                "completed": False,
                "result": None
            }
        
        session = in_memory_sessions[session_id]
        session["answers"].append(answer_doc)
        session["tokens"].append(token_doc)
        return True

    # MongoDB update
    db.sessions.update_one(
        {"session_id": session_id},
        {"$setOnInsert": {"session_id": session_id, "answers": [], "tokens": [], "chat_history": []}},
        upsert=True
    )
    return db.sessions.update_one(
        {"session_id": session_id},
        {
            "$push": {
                "answers": answer_doc,
                "tokens": token_doc
            }
        }
    )

def save_prediction_result(session_id: str, result_doc: dict):
    """
    Save the final diagnosis/fusion model prediction results.
    """
    if use_in_memory_fallback:
        if session_id not in in_memory_sessions:
            in_memory_sessions[session_id] = {
                "session_id": session_id,
                "answers": [],
                "tokens": [],
                "chat_history": []
            }
        session = in_memory_sessions[session_id]
        session["result"] = result_doc
        session["completed"] = True
        return True
        
    return db.sessions.update_one(
        {"session_id": session_id},
        {"$set": {"result": result_doc, "completed": True}},
        upsert=True
    )

def save_chat_message(session_id: str, role: str, content: str):
    """
    Save a therapist chat conversation step.
    """
    if use_in_memory_fallback:
        if session_id not in in_memory_sessions:
            in_memory_sessions[session_id] = {
                "session_id": session_id,
                "answers": [],
                "tokens": [],
                "chat_history": [],
                "completed": False,
                "result": None
            }
        session = in_memory_sessions[session_id]
        if "chat_history" not in session:
            session["chat_history"] = []
        session["chat_history"].append({"role": role, "content": content})
        return True

    # MongoDB update
    db.sessions.update_one(
        {"session_id": session_id},
        {"$setOnInsert": {"session_id": session_id, "chat_history": []}},
        upsert=True
    )
    return db.sessions.update_one(
        {"session_id": session_id},
        {"$push": {"chat_history": {"role": role, "content": content}}}
    )

def save_feedback(session_id: str, rating: int, feedback_text: str, helpful: bool):
    """
    Save rating and comments.
    """
    if use_in_memory_fallback:
        if session_id in in_memory_sessions:
            in_memory_sessions[session_id]["feedback"] = {
                "rating": rating,
                "text": feedback_text,
                "helpful": helpful
            }
        return True
        
    return db.sessions.update_one(
        {"session_id": session_id},
        {"$set": {"feedback": {"rating": rating, "text": feedback_text, "helpful": helpful}}}
    )
