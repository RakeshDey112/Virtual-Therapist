class QuestionnaireService:
    def calculate_score(self, answers: dict):
        score = sum(answers.values())

        if score <= 4:
            level = "Minimal Depression"
        elif score <= 9:
            level = "Mild Depression"
        elif score <= 14:
            level = "Moderate Depression"
        elif score <= 19:
            level = "Moderately Severe"
        else:
            level = "Severe Depression"
        
        return {"score": score, "severity": level}
