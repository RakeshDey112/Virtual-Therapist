# Data Folder Structure (FER-2013 + AffectNet + PHQ)

## FER-2013 (ImageFolder)
- raw/FER2013/train/ and test/ each contain 7 emotion folders (angry, disgust, fear, happy, neutral, sad, surprise).
- Used with PyTorch `ImageFolder` for CNN training.

## AffectNet
- raw/AffectNet/train/, valid/, test/ each contain 7 emotion folders.
- `data.yaml` is included for YOLOv8 classification training.
- Used with PyTorch `ImageFolder` or YOLO pipelines.

## PHQ Dataset
- raw/PHQ9_dataset.csv → Place questionnaire data with columns q1..q9 and label.

## processed/
- Stores generated numpy arrays for embeddings, questionnaire vectors, and fusion features.

## therapy_resources/
- Store meditation audio, music playlists, CBT scripts.

This structure supports CNN-based emotion detection + PHQ fusion + virtual therapist modules.
