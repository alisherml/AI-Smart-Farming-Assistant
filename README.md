
# 🌱 AI Smart Farming Assistant

### AI-Powered Smart Agriculture Intelligence Platform

An intelligent agriculture platform that combines **Deep Learning, Computer Vision, Generative AI, and agricultural intelligence** to help farmers analyze crop health, identify plant diseases, and access intelligent farming guidance.

Built using **React, FastAPI, PyTorch, EfficientNet-B0, LangChain, RAG, and Gemini AI**.

---

## 🌾 Overview

Traditional farming often depends on manual crop inspection and access to agricultural expertise. Identifying diseases early and obtaining reliable farming guidance can be challenging.

AI Smart Farming Assistant aims to address these challenges through an integrated AI-powered application that provides crop disease detection, agricultural assistance, weather intelligence, and soil-related information.

The platform combines a custom-trained deep learning model with a modern web dashboard and AI-powered conversational assistance.

## 🎯 Project Objectives

- Detect plant diseases using Deep Learning and Computer Vision.
- Support early crop health assessment through image analysis.
- Provide intelligent agricultural guidance using Generative AI.
- Integrate weather and soil-related agricultural information.
- Build an accessible and interactive smart farming dashboard.
- Develop a modular architecture for future agricultural intelligence features.

---

## ✨ Features

### 🌿 AI Crop Disease Detection

- Upload crop or plant leaf images for AI analysis.
- Classify images across 38 PlantVillage disease and healthy-leaf categories.
- Custom-trained EfficientNet-B0 model using PyTorch.
- Transfer Learning with pretrained ImageNet weights.
- Prediction results with confidence scores.
- Dedicated FastAPI disease analysis endpoint.

### 🤖 AI Farming Assistant

- Conversational agricultural assistance.
- Gemini LLM API integration.
- LangChain-based AI application development.
- Retrieval-Augmented Generation (RAG) for agricultural knowledge retrieval.
- System prompt engineering for controlled assistant behavior.
- Intelligent farming guidance and agricultural question answering.

### 🌦️ Weather Intelligence

- Dedicated weather module and frontend API service.
- Environmental information to support farming decisions.
- Foundation for weather-aware agricultural recommendations.

### 🌱 Soil Intelligence

- Dedicated soil information module and API service.
- Soil-related agricultural information and guidance.
- Foundation for soil-aware farming recommendations.

### 📊 Interactive Dashboard

- Modern React and Vite frontend.
- Centralized agricultural intelligence interface.
- Crop image upload and disease analysis.
- AI farming chatbot.
- Weather and soil information modules.
- Interactive results and responsive application design.

### ⚙️ FastAPI Backend

- REST API architecture.
- Deep learning model loading and inference.
- Image upload and prediction processing.
- Backend health monitoring.
- Swagger interactive API documentation.
- Frontend-backend integration.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Farmer / User] --> B[React Dashboard]

    B --> C[Crop Disease Detection]
    B --> D[AI Farming Assistant]
    B --> E[Weather Intelligence]
    B --> F[Soil Intelligence]

    C --> G[FastAPI Backend]
    G --> H[Image Preprocessing]
    H --> I[EfficientNet-B0]
    I --> J[38-Class Prediction]
    J --> K[Confidence Score]
    K --> B

    D --> L[LangChain AI Pipeline]
    L --> M[RAG Knowledge Retrieval]
    M --> N[Agricultural Knowledge]
    L --> O[Gemini LLM]
    N --> O
    O --> B

    E --> P[Weather API Service]
    F --> Q[Soil API Service]

    P --> B
    Q --> B
```

### System Workflow

1. The farmer accesses the React dashboard.
2. The frontend communicates with the backend through API services.
3. The user uploads a crop image for disease analysis.
4. FastAPI receives and preprocesses the image.
5. EfficientNet-B0 predicts one of the trained 38 categories.
6. The backend returns prediction and confidence information.
7. The frontend displays the analysis results.
8. The AI assistant processes agricultural questions through LangChain and Gemini.
9. RAG retrieves relevant agricultural knowledge to support assistant responses.
10. Weather and soil modules provide their respective information through dedicated services.

---

## 🧠 Deep Learning Model

### EfficientNet-B0

The disease detection module uses EfficientNet-B0, a convolutional neural network architecture designed to balance classification performance and computational efficiency.

The model was initialized with pretrained ImageNet weights and fine-tuned on the PlantVillage dataset for plant disease classification.

### Model Configuration

| Parameter | Value |
|---|---|
| Model Architecture | EfficientNet-B0 |
| Framework | PyTorch |
| Dataset | PlantVillage |
| Number of Classes | 38 |
| Input Resolution | 224 × 224 |
| Batch Size | 32 |
| Optimizer | AdamW |
| Learning Rate | 0.0001 |
| Weight Decay | 0.0001 |
| Loss Function | CrossEntropyLoss |
| Training Hardware | NVIDIA Tesla T4 GPU |
| Mixed Precision | Enabled |
| Best Checkpoint | Epoch 13 |

### Dataset Preparation

- PlantVillage dataset preparation and cleaning.
- Removal of background-only image category.
- 38 disease and healthy-leaf classification categories.
- Training, validation, and testing split.
- Training image augmentation.
- WeightedRandomSampler for class imbalance handling.
- Consistent evaluation preprocessing and normalization.

### Dataset Statistics

| Split | Images |
|---|---:|
| Training | 38,013 |
| Validation | 8,146 |
| Testing | 8,146 |
| Total | 54,305 |

---

## 📈 Model Performance

The trained EfficientNet-B0 model achieved strong performance on the held-out PlantVillage test dataset.

| Metric | Result |
|---|---:|
| Test Accuracy | 99.84% |
| Macro Precision | 99.76% |
| Macro Recall | 99.82% |
| Macro F1-Score | 99.79% |
| Weighted F1-Score | 99.84% |

### Inference Performance

| Metric | Result |
|---|---:|
| Test Images | 8,146 |
| Total Inference Time | 19.51 seconds |
| Throughput | 417.59 images/second |

> **Evaluation Note:** These results were obtained on the PlantVillage test split. Performance on real-world crop images may vary due to environmental conditions, image quality, backgrounds, and differences in crop varieties.

---

## 🛠️ Technology Stack

### Frontend

- React
- JavaScript
- Vite
- Tailwind CSS
- CSS
- REST API Integration

### Backend

- Python
- FastAPI
- Uvicorn
- REST APIs

### Deep Learning & Computer Vision

- PyTorch
- Torchvision
- EfficientNet-B0
- OpenCV
- Pillow
- NumPy

### Generative AI & RAG

- Gemini API
- LangChain
- Large Language Models
- Retrieval-Augmented Generation
- Embeddings and Vector Database Integration

### Development & Training

- Google Colab
- NVIDIA Tesla T4 GPU
- PlantVillage Dataset
- Transfer Learning
- Image Augmentation
- Model Evaluation

---

## 📂 Project Structure

```text
AI-Smart-Farming-Assistant/
│
├── frontend/
│   │
│   ├── src/
│   │   ├── assets/
│   │   │   └── hero.png
│   │   │
│   │   ├── components/
│   │   │   ├── Chatbot.jsx
│   │   │   └── Chatbot.css
│   │   │
│   │   ├── services/
│   │   │   ├── chatApi.js
│   │   │   ├── diseaseapi.js
│   │   │   ├── soilApi.js
│   │   │   └── weatherApi.js
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── config.js
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── backend/
│   ├── models/
│   │   └── efficientnet_b0_best_model.pt
│   │
│   ├── main.py
│   ├── class_mapping.json
│   └── requirements.txt
│
├── notebooks/
│   └── model_training.ipynb
│
├── docs/
│   └── screenshots/
│
├── .gitignore
├── README.md
└── LICENSE
```

*The backend structure shown is the intended repository organization. Adjust it to match the actual uploaded backend files.*

---

## 🚀 Installation & Setup

### Prerequisites

- Python
- Node.js and npm
- Git
- Trained EfficientNet-B0 model checkpoint
- Gemini API key for AI assistant functionality

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/AI-Smart-Farming-Assistant.git

cd AI-Smart-Farming-Assistant
```

### 2. Setup Backend

```bash
cd backend

pip install -r requirements.txt
```

Ensure the trained model checkpoint and class mapping file are available at the configured paths.

Configure API credentials using environment variables or the backend configuration.

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

Swagger API Documentation:

```text
http://127.0.0.1:8000/docs
```

Health Check:

```text
http://127.0.0.1:8000/health
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Open the Vite development URL, normally:

```text
http://localhost:5173
```

### 4. Frontend-Backend Configuration

Configure the frontend API services to point to the running backend.

For local development:

```text
http://127.0.0.1:8000
```

If using a temporary Google Colab backend URL, update the frontend configuration whenever the runtime URL changes.

Ensure CORS allows the frontend origin.

---

## 📡 API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/` | GET | Backend information |
| `/health` | GET | Backend and model health |
| `/docs` | GET | Swagger API documentation |
| `/api/v1/disease/analyze` | POST | Crop image disease analysis |

### Example Disease Prediction

```json
{
  "prediction": "Corn___healthy",
  "confidence": 95.21,
  "status": "high_confidence"
}
```

*Example output from an inference test. The exact response format depends on the current backend implementation.*

---

## 🔐 Security

- Never commit API keys or passwords.
- Keep `.env` files out of version control.
- Use `.env.example` for configuration templates.
- Validate image uploads and unsupported input.
- Avoid committing private credentials or service tokens.
- Keep large datasets and temporary training files outside the main source repository.

---

## 📍 Development Progress

### Completed

- PlantVillage dataset preparation.
- 38-class disease classification pipeline.
- EfficientNet-B0 transfer learning and training.
- Model checkpoint selection and evaluation.
- FastAPI backend foundation.
- Disease analysis endpoint.
- Health endpoint and Swagger documentation.
- React + Vite dashboard.
- Frontend API service organization.
- AI chatbot frontend integration.
- Gemini and LangChain-based assistant development.

### Ongoing Development

- Agricultural knowledge integration through RAG.
- Improved assistant response quality and reliability.
- Image validation and uncertainty handling.
- Weather and soil intelligence integration.
- Backend deployment and frontend connectivity.
- Real-world crop image support.
- Expanded farming recommendations and decision support.

---

## 🔮 Future Enhancements

- Real-world crop image dataset expansion.
- Non-leaf image detection and input validation.
- Disease-specific treatment and prevention guidance.
- Weather-aware farming action plans.
- Soil-aware fertilizer and crop recommendations.
- Multilingual AI farming assistance.
- Verified agricultural knowledge retrieval.
- Improved prediction confidence and uncertainty handling.
- Cloud deployment and scalable inference.
- Additional crop categories and intelligent farming modules.

---

## 🌍 Project Vision

AI Smart Farming Assistant aims to make agricultural intelligence more accessible by combining Deep Learning, Computer Vision, and Generative AI into one platform.

The long-term vision is to evolve the application into a **Smart Agriculture Intelligence Platform** that helps farmers make informed decisions through crop health analysis, environmental information, agricultural knowledge, and AI-powered decision support.

---

## 👨‍💻 Developer

**AI/ML Engineering & Computer Science Student**

Project: AI Smart Farming Assistant

Focus Areas:

- Machine Learning & Deep Learning
- Artificial Neural Networks
- Convolutional Neural Networks
- Transfer Learning
- Generative AI

- FastAPI & React

---

## 📄 License

This project is intended to use the MIT License.

See the `LICENSE` file for details.

---

⭐ If you find this project interesting, consider starring the repository and following its development.
