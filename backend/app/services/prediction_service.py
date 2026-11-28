import os
import joblib
import numpy as np
from app.core.logger import logger

class PredictionService:
    def __init__(self):
        # Paths to models
        current_dir = os.path.dirname(os.path.abspath(__file__))
        model_path = os.path.join(current_dir, "..", "models", "phq_model.pkl")
        scaler_path = os.path.join(current_dir, "..", "..", "..", "models", "phq_classifier", "phq_scaler.pkl")
        
        # Double check backup scaler path
        if not os.path.exists(scaler_path):
            scaler_path = os.path.join(current_dir, "..", "models", "phq_scaler.pkl")
            
        logger.info(f"Loading PHQ model: {model_path}")
        logger.info(f"Loading PHQ scaler: {scaler_path}")
        
        try:
            self.model = joblib.load(model_path)
            self.scaler = joblib.load(scaler_path)
            self.models_loaded = True
            logger.info("PHQ models loaded successfully.")
        except Exception as e:
            logger.error(f"Failed to load PHQ models: {e}. Running in fallback/clinical rules mode.")
            self.models_loaded = False

    def predict_depression(self, tokens: list) -> dict:
        """
        Receives 9 questionnaire answer tokens with facial emotion data,
        calculates PHQ-9 score, runs ML classification, applies emotion fusion,
        and returns severity metrics with recommendations.
        """
        # 1. Sum up PHQ-9 answers (each is 0 to 3)
        scores = [int(t.get("phq9_score", 0)) for t in tokens]
        phq9_total = sum(scores)
        
        # Ensure exactly 9 items
        if len(scores) < 9:
            # Pad with 0s if incomplete
            scores += [0] * (9 - len(scores))
            
        # Clinical baseline mapping
        if phq9_total <= 4:
            clinical_level = "None"
        elif phq9_total <= 9:
            clinical_level = "Mild"
        elif phq9_total <= 14:
            clinical_level = "Moderate"
        else:
            clinical_level = "Severe"
            
        # 2. Extract emotion trends across all questions
        sads = []
        fears = []
        angrys = []
        happys = []
        neutrals = []
        
        for t in tokens:
            emotions = t.get("emotions", {})
            sads.append(emotions.get("sad", 0.0))
            fears.append(emotions.get("fear", 0.0))
            angrys.append(emotions.get("angry", 0.0))
            happys.append(emotions.get("happy", 0.0))
            neutrals.append(emotions.get("neutral", 0.0))
            
        avg_sad = float(np.mean(sads)) if sads else 0.0
        avg_fear = float(np.mean(fears)) if fears else 0.0
        avg_angry = float(np.mean(angrys)) if angrys else 0.0
        avg_happy = float(np.mean(happys)) if happys else 0.0
        avg_neutral = float(np.mean(neutrals)) if neutrals else 0.0
        
        # 3. Model inference (RandomForest Classifier)
        probs = {
            "None": 0.0,
            "Mild": 0.0,
            "Moderate": 0.0,
            "Severe": 0.0
        }
        
        if self.models_loaded:
            try:
                # Format features shape (1, 9) and scale
                input_features = np.array(scores[:9]).reshape(1, -1)
                scaled_features = self.scaler.transform(input_features)
                
                # Predict probabilities
                class_probs = self.model.predict_proba(scaled_features)[0]
                
                # Map trained classes ([0, 1, 2] corresponding to None, Mild, Moderate)
                probs["None"] = float(class_probs[0])
                probs["Mild"] = float(class_probs[1])
                if len(class_probs) > 2:
                    probs["Moderate"] = float(class_probs[2])
                    
            except Exception as e:
                logger.error(f"Error during model classification: {e}")
                self.models_loaded = False
                
        # Fallback to direct clinical rules if ML model fails or classes are incomplete
        if not self.models_loaded or phq9_total >= 15:
            # Set high baseline probability for the clinical class
            if clinical_level == "None":
                probs["None"] = 0.8
                probs["Mild"] = 0.2
            elif clinical_level == "Mild":
                probs["None"] = 0.2
                probs["Mild"] = 0.6
                probs["Moderate"] = 0.2
            elif clinical_level == "Moderate":
                probs["Mild"] = 0.2
                probs["Moderate"] = 0.6
                probs["Severe"] = 0.2
            else:
                probs["Moderate"] = 0.2
                probs["Severe"] = 0.8

        # 4. Multimodal Fusion (Adjust probabilities using facial emotion trends)
        negative_affect = avg_sad + avg_fear + (avg_angry * 0.5)
        
        if negative_affect > 0.4:
            # Shift probability mass towards higher risk
            shift = min(0.25, negative_affect * 0.4)
            if probs["None"] > shift:
                probs["None"] -= shift
                probs["Moderate"] += shift * 0.6
                probs["Severe"] += shift * 0.4
            elif probs["Mild"] > shift:
                probs["Mild"] -= shift
                probs["Moderate"] += shift * 0.6
                probs["Severe"] += shift * 0.4
                
        if avg_happy > 0.35:
            # Shift probability mass towards lower risk (protective factor)
            shift = min(0.20, avg_happy * 0.3)
            if probs["Severe"] > shift:
                probs["Severe"] -= shift
                probs["Mild"] += shift * 0.5
                probs["None"] += shift * 0.5
            elif probs["Moderate"] > shift:
                probs["Moderate"] -= shift
                probs["Mild"] += shift * 0.6
                probs["None"] += shift * 0.4

        # Normalize probabilities to sum to 1
        total_prob = sum(probs.values())
        if total_prob > 0:
            probs = {k: v / total_prob for k, v in probs.items()}
            
        # 5. Determine final fused classification
        predicted_level = max(probs, key=probs.get)
        confidence = probs[predicted_level]
        
        # Override to clinical level if score indicates Severe (safety check)
        if phq9_total >= 15 and predicted_level != "Severe":
            predicted_level = "Severe"
            confidence = max(confidence, 0.75)
            
        class_mapping = {"None": 0, "Mild": 1, "Moderate": 2, "Severe": 3}
        predicted_class = class_mapping[predicted_level]
        
        # 6. Generate Recommendations
        recommendations = []
        if predicted_level == "None":
            recommendations = [
                "Maintain your positive routine of sleeping 7-8 hours daily.",
                "Continue staying physically active and connected with your friends.",
                "Try incorporating a weekly gratitude journaling habit to sustain wellbeing."
            ]
        elif predicted_level == "Mild":
            recommendations = [
                "Practice guided breathing for 5 minutes during times of tension.",
                "Listen to calming classical or ambient music tracks recommended in the virtual therapist space.",
                "Track your mood daily on the dashboard to spot changes early."
            ]
        elif predicted_level == "Moderate":
            recommendations = [
                "Engage in daily Cognitive Behavioral Therapy (CBT) journaling for 10 minutes.",
                "Try a 10-minute guided mindfulness or body-scan meditation script.",
                "Reach out to close friends or family members to share your current experience.",
                "Consider scheduling an exploratory consultation with a therapist."
            ]
        else: # Severe
            recommendations = [
                "Please consult a certified medical professional or mental health therapist as soon as possible.",
                "Establish a simple daily routine focusing on regular meals, hydration, and gentle walks.",
                "Keep emergency helpline numbers (988 for crisis support) saved in your speed dial.",
                "Spend time with trusted, supportive loved ones to avoid isolating yourself."
            ]
            
        return {
            "predicted_level": predicted_level,
            "predicted_class": predicted_class,
            "confidence": float(confidence),
            "probabilities": probs,
            "severity_score": float((phq9_total / 27.0) * 100.0),
            "phq9_total": int(phq9_total),
            "recommendations": recommendations
        }
