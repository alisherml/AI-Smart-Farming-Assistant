
import json
import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image

MODEL_PATH = "models/efficientnet_b0_best_model.pt"
CLASS_NAMES_PATH = "class_names.json"

device = torch.device("cpu")

with open(CLASS_NAMES_PATH, "r") as f:
    class_names = json.load(f)

model = models.efficientnet_b0(weights=None)

model.classifier[0] = nn.Dropout(p=0.2)
model.classifier[1] = nn.Linear(1280, len(class_names))

checkpoint = torch.load(
    MODEL_PATH,
    map_location=device,
    weights_only=True
)

if isinstance(checkpoint, dict) and "model_state_dict" in checkpoint:
    model.load_state_dict(checkpoint["model_state_dict"])
else:
    model.load_state_dict(checkpoint)

model.to(device)
model.eval()

transform = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

def predict_disease(image: Image.Image):
    image = image.convert("RGB")
    image_tensor = transform(image).unsqueeze(0).to(device)

    with torch.inference_mode():
        outputs = model(image_tensor)
        probabilities = torch.softmax(outputs, dim=1)
        confidence, predicted_index = torch.max(probabilities, dim=1)

    index = predicted_index.item()
    confidence_value = confidence.item() * 100

    return {
        "class_index": index,
        "class_name": class_names[index],
        "confidence": round(confidence_value, 2)
    }
