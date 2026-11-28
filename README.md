# 🧠 MindScan — Multimodal AI Mental Health Assistant & Depression Risk Detection

[![Python Version](https://img.shields.io/badge/Python-3.10%2B-blue.svg?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React_18-61DAFB.svg?logo=react&logoColor=black)](https://react.dev/)
[![PyTorch](https://img.shields.io/badge/Deep_Learning-PyTorch-EE4C2C.svg?logo=pytorch&logoColor=white)](https://pytorch.org/)
[![Google Gemini](https://img.shields.io/badge/AI_Therapist-Google_Gemini-4285F4.svg?logo=google&logoColor=white)](https://ai.google.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS-38B2AC.svg?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

An intelligent, non-invasive mental health assessment platform combining real-time **Facial Emotion Recognition (FER)**, the clinically validated **Patient Health Questionnaire (PHQ-9)**, and **Multimodal Feature Fusion** to detect early indicators of depression. The platform includes an empathetic **AI Virtual Therapist** powered by Google Gemini and Cognitive Behavioral Therapy (CBT) principles to provide instant coping strategies and therapeutic support.

---

## 📌 Table of Contents

- [Overview](#-overview)
- [System Architecture](#-system-architecture)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Directory Structure](#-project-directory-structure)
- [Machine Learning & Data Pipeline](#-machine-learning--data-pipeline)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [1. Backend Setup](#1-backend-setup)
  - [2. Frontend Setup](#2-frontend-setup)
- [API Endpoints](#-api-endpoints)
- [Ethical & Clinical Disclaimer](#-ethical--clinical-disclaimer)
- [License](#-license)

---

## 🌟 Overview

Depression is one of the leading global causes of disability, yet traditional diagnostic avenues face significant barriers including social stigma, subjectivity, and limited access to clinical professionals.

**MindScan** addresses this challenge with a dual-modality approach:
1. **Behavioral / Physiological Modality**: Real-time webcam micro-expression and facial affect analysis tracking emotional transitions during testing.
2. **Psychometric Modality**: Standardized PHQ-9 self-report clinical evaluation.
3. **Multimodal Late Fusion**: Integrates psychometric scores with synchronized facial emotion embeddings to generate calibrated depression risk assessments.
4. **Empathetic Intervention**: Context-aware virtual therapist providing immediate CBT-aligned support, mood reflection, and grounding exercises.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    User([User]) <--> Frontend[React 18 + Vite SPA]
    
    subgraph Client-Side Analysis
        Webcam[Webcam Video Stream] --> FaceDetect[Facial Feature & Emotion Tracker]
        Questions[PHQ-9 Interactive Cards] --> UserAnswers[Question Responses]
    end
    
    Frontend --> Webcam
    Frontend --> Questions
    
    subgraph Backend [FastAPI Service]
        FaceDetect --> |Emotion Embeddings & AU Vectors| VideoRouter["/api/v1/video & /phq9/answer"]
        UserAnswers --> |Questionnaire Scores 0-3| VideoRouter
        
        VideoRouter --> DB[(MongoDB Database)]
        
        PredictRouter["/api/v1/predict/depression"] --> FusionEngine[Multimodal Fusion Classifier]
        FusionEngine --> SeverityCalc[Severity & Risk Categorization]
        SeverityCalc --> ResultData[Diagnostic Assessment Report]
        
        TherapistRouter["/api/v1/therapist/chat"] --> GeminiAPI[Google Gemini Generative AI]
        TherapistRouter --> CBTResources[CBT Prompts & Music Recommendation]
    end
    
    ResultData --> Frontend
    GeminiAPI --> Frontend
```

---

## ✨ Key Features

- **Real-Time Facial Emotion Tracking**: Analyzes facial expressions (Happy, Sad, Angry, Fearful, Disgusted, Surprised, Neutral) using an optimized CNN architecture with live confidence visualization.
- **Clinically Validated PHQ-9 Assessment**: Guides users through 9 standardized diagnostic questions with synchronized frame-level emotion capture.
- **Multimodal Risk Classification**: Combines psychometric scoring vectors with visual affect embeddings to produce nuanced risk levels:
  - *Minimal / None (0–4)*
  - *Mild (5–9)*
  - *Moderate (10–14)*
  - *Moderately Severe (15–19)*
  - *Severe (20–27)*
- **AI Virtual Therapist**: Powered by Google Gemini (`gemini-pro` / `google-generativeai`), delivering empathetic, non-judgmental conversational assistance tailored to the user's specific assessment outcome.
- **Therapeutic Resources**: Instant access to curated music therapy playlists, mindfulness techniques, and evidence-based CBT exercises.
- **Interactive Visual Analytics**: Radar charts, score timelines, and emotion breakdowns built with Recharts.

---

## 💻 Tech Stack

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS & PostCSS
- **Visualization**: Recharts (radar, bar, and area charts)
- **Icons**: Lucide React
- **HTTP Client**: Axios

### Backend & API
- **Framework**: FastAPI (Python 3.10+)
- **Server**: Uvicorn (ASGI)
- **Database**: MongoDB (via Motor and PyMongo)
- **Data Validation**: Pydantic
- **Logging**: Rich and Python standard logging

### Machine Learning & Data Science
- **Deep Learning**: PyTorch (`torch`, `torchvision`)
- **Computer Vision**: OpenCV (`opencv-python`)
- **Data Processing**: NumPy, Pandas, Scikit-learn, Joblib
- **Generative AI**: Google Generative AI SDK (`google-generativeai`)
- **Datasets**: FER-2013, AffectNet, PHQ-9 clinical datasets

---

## 📂 Project Directory Structure

```text
Major_Project/
├── backend/                        # FastAPI REST API
│   ├── app/
│   │   ├── core/                   # Configuration, exceptions, and logging
│   │   │   ├── config.py
│   │   │   ├── exceptions.py
│   │   │   └── logger.py
│   │   ├── db/                     # MongoDB connection and schema helpers
│   │   │   └── database.py
│   │   ├── models/                 # Pretrained weights and model placeholders
│   │   │   └── cnn_emotion_model.pth
│   │   ├── routes/                 # API endpoint routers
│   │   │   ├── phq9_routes.py      # PHQ-9 question retrieval & submission
│   │   │   ├── predict_routes.py   # Multimodal depression prediction
│   │   │   ├── therapist_routes.py # AI Therapist conversation & music
│   │   │   ├── video_routes.py     # Webcam emotion tracking
│   │   │   └── feedback_routes.py  # User feedback collection
│   │   ├── services/               # Core business logic & model inference
│   │   │   ├── chatbot_service.py
│   │   │   ├── prediction_service.py
│   │   │   └── therapist_service.py
│   │   └── main.py                 # FastAPI application entry point
│   ├── .env.example                # Template for environment variables
│   ├── requirements.txt            # Python dependencies
│   └── run.sh                      # Backend startup shell script
│
├── frontend/                       # React 18 + Vite frontend
│   ├── src/
│   │   ├── components/             # Reusable UI widgets
│   │   │   ├── EmotionMeter.jsx    # Real-time emotion breakdown meter
│   │   │   ├── NavigationBar.jsx   # Top navigation bar
│   │   │   ├── QuestionCard.jsx    # PHQ-9 question carousel item
│   │   │   ├── ScoreGraph.jsx      # Assessment chart visualization
│   │   │   ├── TherapistChat.jsx   # Conversational therapist UI
│   │   │   └── WebcamCapture.jsx   # Video frame acquisition
│   │   ├── pages/                  # Page routes
│   │   │   ├── Home.jsx            # Landing page
│   │   │   ├── Assessment.jsx      # Live questionnaire + camera workflow
│   │   │   ├── Dashboard.jsx       # Historical progress & analytics
│   │   │   ├── Results.jsx         # Diagnostic report & breakdown
│   │   │   └── Therapist.jsx       # Chatbot therapy session page
│   │   ├── services/               # Axios API client functions
│   │   │   └── api.js
│   │   ├── App.jsx                 # Route management
│   │   └── main.jsx
│   ├── package.json                # Frontend package configuration
│   └── vite.config.js              # Vite configuration
│
├── models/                         # Training pipelines and architecture specs
│   ├── emotion_cnn/                # CNN architecture & PyTorch training notebook
│   ├── fusion_model/               # Multimodal fusion model experiments
│   ├── phq_classifier/             # Psychometric vectorizer and scaler
│   └── chatbot/                    # Therapy prompts and conversational configs
│
├── notebooks/                      # Jupyter research & EDA notebooks
│   ├── CNN_Training.ipynb
│   ├── EDA_Emotion.ipynb
│   ├── EDA_PHQ9.ipynb
│   └── Fusion_Model_Experiments.ipynb
│
├── data/                           # Data directory (Raw datasets excluded)
│   ├── therapy_resources/          # CBT guides and music recommendations
│   └── README.md                   # Dataset setup instructions
│
├── .gitignore                      # Git exclusion rules
└── README.md                       # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your machine:
- **Python 3.10+** (Python 3.11 / 3.12 / 3.13 supported)
- **Node.js 18+** & npm / pnpm
- **MongoDB** (Local instance running at `mongodb://localhost:27017` or MongoDB Atlas URI)
- A **Google AI Studio API Key** (for Gemini AI Therapist features)

---

### 1. Backend Setup

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

2. **Create and activate a virtual environment**:
   - **Windows**:
     ```powershell
     python -m venv venv
     .\venv\Scripts\activate
     ```
   - **Linux / macOS**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**:
   Create a `.env` file from the provided `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and enter your credentials:
   ```env
   GOOGLE_API_KEY=your_google_gemini_api_key_here
   MONGO_URL=mongodb://localhost:27017
   MONGO_DB=mental_health_ai
   ENVIRONMENT=development
   ```

5. **Start the backend server**:
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```
   The API will be accessible at `http://localhost:8000`. You can inspect interactive Swagger documentation at `http://localhost:8000/docs`.

---

### 2. Frontend Setup

1. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install node dependencies**:
   ```bash
   npm install
   ```

3. **Launch the development server**:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5000` (or `http://localhost:3000`).

---

## 🔌 API Endpoints

| Category | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET` | `/` | Service health status check |
| **PHQ-9** | `GET` | `/api/v1/phq9/questions` | List all 9 clinical questions |
| **PHQ-9** | `POST` | `/api/v1/phq9/answer` | Save question answer with synchronized emotion data |
| **Prediction** | `POST` | `/api/v1/predict/depression` | Compute multimodal depression classification |
| **Prediction** | `GET` | `/api/v1/predict/result/{session_id}` | Retrieve diagnostic report for a session |
| **Therapist** | `GET` | `/api/v1/therapist/greeting/{session_id}`| Generate assessment-tailored welcome greeting |
| **Therapist** | `POST` | `/api/v1/therapist/chat` | Send message to AI virtual therapist |
| **Therapist** | `GET` | `/api/v1/therapist/recommend/music` | Fetch restorative music therapy recommendations |
| **Feedback** | `POST` | `/api/v1/feedback` | Submit user feedback and satisfaction ratings |

---

## 🔬 Machine Learning & Data Pipeline

1. **Facial Emotion Recognition**:
   - Trained on FER-2013 and AffectNet datasets.
   - Extracts 7 primary emotional states and 512-dimensional emotion embeddings from facial crop regions.
2. **PHQ-9 Psychometric Representation**:
   - Numerical encoding of responses scaled via standard psychometric scalers (`phq_scaler.pkl`).
3. **Multimodal Late Fusion**:
   - Concatenates temporal emotion summary vectors with clinical questionnaire responses.
   - Evaluated using ensemble classification models to predict risk categories with high confidence and resilience to individual modality noise.

---

## ⚠️ Ethical & Clinical Disclaimer

> [!IMPORTANT]
> **MindScan is an academic and investigative research application.** It is intended solely for preliminary risk indication, educational demonstration, and supportive conversational intervention. It **is not** a substitute for professional clinical diagnosis, psychiatric consultation, or medical treatment.
> 
> If you or someone you know is experiencing severe distress or thoughts of self-harm, please reach out to qualified healthcare providers or emergency helplines:
> - **National Suicide Prevention Lifeline (US)**: 988 or 1-800-273-8255
> - **KIRAN Mental Health Helpline (India)**: 1800-599-0019
> - **International Helplines**: [Find A Helpline](https://findahelpline.com/)

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
