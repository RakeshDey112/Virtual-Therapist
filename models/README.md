models/ README

Structure:
- emotion_cnn/: PyTorch notebook to train emotion CNN, saved model placeholder
- phq_classifier/: Notebook to train PHQ classifier (sklearn), model placeholder
- fusion_model/: Notebook to train fusion model combining embeddings and PHQ
- chatbot/: Rasa skeleton and therapy prompts for virtual therapist

Instructions:
1. Put FER-2013 CSV at data/raw/FER2013/fer2013.csv
2. Run emotion_cnn/train_emotion_model.ipynb to create model.pth
3. Create processed numpy arrays for embeddings and questionnaire vectors
4. Run fusion_model notebook to train fusion classifier
