import io
import os
from typing import List, Dict, Any

import torch
import torch.nn.functional as F
from torchvision import transforms, models
from PIL import Image

from labels_food101 import CLASS_NAMES

MODEL_PATH = os.getenv("MODEL_PATH", "food_101_resnet50.pth")
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

_image_transform = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

_model = None  # type: ignore

def load_model() -> torch.nn.Module:
    global _model
    if _model is None:
        # Create base architecture matching training (assume resnet50)
        model = models.resnet50(weights=None)
        # Adjust final layer to 101 classes if not already
        num_ftrs = model.fc.in_features
        if model.fc.out_features != len(CLASS_NAMES):
            model.fc = torch.nn.Linear(num_ftrs, len(CLASS_NAMES))
        # Load weights
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(f"Model weights not found at {MODEL_PATH}. Set MODEL_PATH env variable if stored elsewhere.")
        state = torch.load(MODEL_PATH, map_location=DEVICE)
        # Support if checkpoint saved with extra keys
        if isinstance(state, dict) and 'state_dict' in state:
            state = state['state_dict']
        # Remove potential 'module.' prefixes
        cleaned_state = {k.replace('module.', ''): v for k, v in state.items()}
        missing, unexpected = model.load_state_dict(cleaned_state, strict=False)
        if missing:
            print(f"[WARN] Missing keys when loading model: {missing}")
        if unexpected:
            print(f"[WARN] Unexpected keys when loading model: {unexpected}")
        model.to(DEVICE)
        model.eval()
        _model = model
    return _model


def prepare_image(image_bytes: bytes) -> torch.Tensor:
    image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
    return _image_transform(image).unsqueeze(0)


def predict(image_tensor: torch.Tensor, top_k: int = 5) -> List[Dict[str, Any]]:
    model = load_model()
    with torch.no_grad():
        image_tensor = image_tensor.to(DEVICE)
        logits = model(image_tensor)
        probs = F.softmax(logits, dim=1)
        top_probs, top_idxs = probs.topk(top_k, dim=1)
        results = []
        for p, idx in zip(top_probs[0].tolist(), top_idxs[0].tolist()):
            results.append({
                'label': CLASS_NAMES[idx],
                'index': idx,
                'probability': float(p)
            })
        return results


def predict_from_bytes(image_bytes: bytes, top_k: int = 5) -> List[Dict[str, Any]]:
    tensor = prepare_image(image_bytes)
    return predict(tensor, top_k=top_k)

"""Model utilities for Food-101 inference."""

