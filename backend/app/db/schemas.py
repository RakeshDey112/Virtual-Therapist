def session_schema(data):
    return {
        "user_id": data["user_id"],
        "emotion": data["emotion"],
        "phq_score": data["score"],
        "timestamp": data["timestamp"]
    }
