import pickle
import numpy as np

class FusionService:
    def __init__(self):
        with open("app/models/fusion_model.pkl", "rb") as f:
            self.model = pickle.load(f)

    def predict(self, payload):
        features = np.array(payload["features"]).reshape(1, -1)
        pred = self.model.predict(features)[0]
        return {"risk_level": pred}
