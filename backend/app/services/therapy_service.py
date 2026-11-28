class TherapyService:
    def generate_suggestions(self, data: dict):
        severity = data.get("severity", "Moderate Depression")
        emotion = data.get("emotion", "Sad")

        suggestions = []

        if emotion in ["Sad", "Angry"]:
            suggestions.append("Practice deep breathing for 5 minutes.")
            suggestions.append("Take a short walk outside.")

        if severity == "Moderate Depression":
            suggestions.append("Start journaling daily for 10 minutes.")
            suggestions.append("Follow a consistent sleep schedule.")

        if severity in ["Severe Depression", "Moderately Severe"]:
            suggestions.append("Please consult a mental health professional.")
            suggestions.append("Try guided meditation for 15 minutes.")

        return {"suggestions": suggestions, "severity": severity, "emotion": emotion}
