
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError
from io import BytesIO
from weather import router as weather_router
from soil import router as soil_router
from pydantic import BaseModel, Field
from typing import Literal


from chatbot.chat import generate_chat_response
class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=10000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=5000)
    history: list[ChatMessage] = Field(default_factory=list)

from model import predict_disease, class_names

app = FastAPI(
    title="AI Smart Farming Assistant",
    description="Backend API for intelligent agriculture",
    version="1.0.0"
)
app.include_router(weather_router)
app.include_router(soil_router)
@app.post("/api/v1/chat")
async def chat_endpoint(request: ChatRequest):
    try:
        history = [
            {
                "role": item.role,
                "content": item.content
            }
            for item in request.history[-12:]
        ]

        result = generate_chat_response(
            message=request.message,
            history=history
        )

        return {
            "success": True,
            "answer": result["answer"],
            "model": result["model"],
            "rag_used": result["rag_used"],
            "sources": result["sources"]
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as e:
        import traceback
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

MAX_FILE_SIZE = 10 * 1024 * 1024

ALLOWED_FORMATS = ["JPEG", "PNG", "WEBP"]


@app.get("/")
def home():
    return {
        "message": "AI Smart Farming Assistant API is running!"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "application": "AI Smart Farming Assistant",
        "version": "1.0.0",
        "model": "EfficientNet-B0",
        "model_loaded": True,
        "device": "CPU",
        "classes": len(class_names)
    }


@app.post("/api/v1/disease/analyze")
async def analyze_crop_image(file: UploadFile = File(...)):

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No filename provided."
        )

    if not file.filename.lower().endswith(
        (".jpg", ".jpeg", ".png", ".webp")
    ):
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG and WEBP images are allowed."
        )

    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    if len(image_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size must not exceed 10 MB."
        )

    try:
        image = Image.open(BytesIO(image_bytes))
        image.verify()

        image = Image.open(BytesIO(image_bytes))
        image_format = image.format
        width, height = image.size
        image = image.convert("RGB")

        if image_format not in ALLOWED_FORMATS:
            raise HTTPException(
                status_code=400,
                detail="Unsupported image format."
            )

    except UnidentifiedImageError:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is not a valid image."
        )

    except OSError:
        raise HTTPException(
            status_code=400,
            detail="Unable to process the uploaded image."
        )

    prediction = predict_disease(image)

    confidence = prediction["confidence"]

    if confidence >= 80:
        status = "high_confidence"
    elif confidence >= 60:
        status = "medium_confidence"
    else:
        status = "low_confidence"

    return {
        "success": True,
        "message": "Image analysis completed successfully.",
        "filename": file.filename,
        "image_format": image_format,
        "width": width,
        "height": height,
        "prediction": {
            **prediction,
            "status": status
        }
    }
