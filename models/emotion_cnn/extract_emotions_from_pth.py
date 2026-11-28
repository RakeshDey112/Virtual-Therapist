import torch
import torch.nn as nn
from torchvision import datasets, transforms
from torch.utils.data import DataLoader
import numpy as np
import os

# ============================================
# 1️⃣ CONFIG
# ============================================
MODEL_PATH = r"C:\\Users\\User\\Downloads\\Major_Project\\models\\emotion_cnn\\model_FER.pth"
VAL_DIR = r"C:\\Users\\User\\Downloads\\Major_Project\\data\\raw\\FER2013\\test"
SAVE_PATH = r"C:\\Users\\User\\Downloads\\Major_Project\\data\\processed\\emotion_embeddings.npy"
BATCH_SIZE = 64
IMG_SIZE = 48  # FER2013 image size

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"✅ Using device: {device}")

# ============================================
# 2️⃣ DEFINE MODEL STRUCTURE MANUALLY (MATCHING THE .pth KEYS)
# ============================================
class SimpleEmotionCNN(nn.Module):
    def __init__(self, num_classes=7):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(1, 32, 3, padding=1),
            nn.ReLU(),
            nn.MaxPool2d(2),

            nn.Conv2d(32, 64, 3, padding=1),
            nn.ReLU(),
            nn.MaxPool2d(2),

            nn.Conv2d(64, 128, 3, padding=1),
            nn.ReLU(),
            nn.MaxPool2d(2),
        )
        # Flatten: 128 x 6 x 6 = 4608
        self.classifier = nn.Sequential(
            nn.Dropout(0.5),                         # index 0 → dropout (no weights)
            nn.Linear(128 * 6 * 6, 256),             # index 1 → Linear
            nn.ReLU(),                              # index 2
            nn.Dropout(0.5),                         # index 3 → dropout again
            nn.Linear(256, num_classes)             # index 4 → Linear
        )

    def forward(self, x):
        x = self.features(x)
        x = x.view(x.size(0), -1)
        x = self.classifier(x)
        return x

    def extract_features(self, x):
        x = self.features(x)
        x = x.view(x.size(0), -1)
        return x

# ============================================
# 3️⃣ LOAD MODEL
# ============================================
model = SimpleEmotionCNN(num_classes=7)
state_dict = torch.load(MODEL_PATH, map_location=device)
model.load_state_dict(state_dict)
model.to(device)
model.eval()
print("✅ Model loaded successfully")

# ============================================
# 4️⃣ DATASET
# ============================================
transform = transforms.Compose([
    transforms.Grayscale(num_output_channels=1),
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize((0.5,), (0.5,))
])

val_dataset = datasets.ImageFolder(root=VAL_DIR, transform=transform)
val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False)

# ============================================
# 5️⃣ FEATURE EXTRACTION
# ============================================
all_embeddings = []
all_labels = []

with torch.no_grad():
    for imgs, labels in val_loader:
        imgs = imgs.to(device)
        feats = model.extract_features(imgs)
        all_embeddings.append(feats.cpu().numpy())
        all_labels.append(labels.numpy())

emotion_embeddings = np.vstack(all_embeddings)
emotion_labels = np.hstack(all_labels)

# ============================================
# 6️⃣ SAVE
# ============================================
os.makedirs(os.path.dirname(SAVE_PATH), exist_ok=True)
np.save(SAVE_PATH, emotion_embeddings)
np.save(SAVE_PATH.replace("emotion_embeddings.npy", "emotion_labels.npy"), emotion_labels)

print(f"✅ Saved emotion embeddings: {emotion_embeddings.shape}")
print(f"✅ Saved labels: {emotion_labels.shape}")
