import base64
import io
import os
import time
from typing import Any, Dict, List, Tuple
from PIL import Image

from flask import Flask, jsonify, request, render_template_string
from flask_cors import CORS
from werkzeug.utils import secure_filename

from model_utils import predict_from_bytes, load_model
from nutrition_data import get_food_info
from labels_food101 import CLASS_NAMES

app = Flask(__name__)
CORS(app) # This will enable CORS for all routes

# Basic request logging
@app.before_request
def _log_request():  # type: ignore
    print(f"[REQ] {request.method} {request.path} args={dict(request.args)}")

def _validate_top_k(raw: Any) -> int:
    try:
        k = int(raw)
    except Exception:
        k = 5
    if k < 1:
        k = 1
    if k > len(CLASS_NAMES):
        k = len(CLASS_NAMES)
    return k

# Download model from GitHub Releases if not present
MODEL_PATH = 'food_101_resnet50.pth'
MODEL_URL = 'https://github.com/nandhubabu/Food-Classification/releases/download/v1.0/food_101_resnet50.pth'

if not os.path.exists(MODEL_PATH):
    print(f"Model file not found. Downloading from {MODEL_URL}...")
    try:
        import requests
        response = requests.get(MODEL_URL, stream=True)
        response.raise_for_status()
        total_size = int(response.headers.get('content-length', 0))
        
        with open(MODEL_PATH, 'wb') as f:
            downloaded = 0
            for chunk in response.iter_content(chunk_size=8192):
                if chunk:
                    f.write(chunk)
                    downloaded += len(chunk)
                    if total_size > 0:
                        percent = (downloaded / total_size) * 100
                        print(f"\rDownloading model: {percent:.1f}% ({downloaded}/{total_size} bytes)", end='')
        print(f"\nModel downloaded successfully!")
    except Exception as e:
        print(f"ERROR: Failed to download model: {e}")
        print("Please ensure the model file is uploaded to GitHub Releases at v1.0")

# Warm model on startup (optional lazy load if you prefer)
_warm = os.getenv("WARM_MODEL", "true").lower() in {"1", "true", "yes"}
if _warm:
    try:
        load_model()
        print("Model loaded and ready.")
    except Exception as e:
        print(f"Failed to load model at startup: {e}")


FORM_HTML = """
<!doctype html>
<html lang=\"en\">
    <head>
        <meta charset=\"utf-8\">
        <title>Food Classification</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 2rem; }
            .predictions { margin-top: 1.5rem; }
            .nutrition { margin-top: 1rem; padding: 0.75rem; border: 1px solid #ddd; background: #fafafa; }
            .nutrition h3 { margin-top: 0; }
            table { border-collapse: collapse; }
            th, td { padding: 6px 10px; border: 1px solid #ccc; }
            .preview { max-width: 300px; margin-top: 1rem; }
        </style>
    </head>
    <body>
        <h1>Food-101 Image Classification</h1>
        <form method=\"post\" action=\"/web_predict?top_k=5\" enctype=\"multipart/form-data\">
            <input type=\"file\" name=\"file\" accept=\"image/*\" required>
            <button type=\"submit\">Predict</button>
        </form>
        {% if results %}
            <div class=\"predictions\">
                <h2>Top {{ results|length }} Predictions</h2>
                <img class=\"preview\" src=\"data:image/jpeg;base64,{{ image_b64 }}\" alt=\"Uploaded image\">
                <table>
                    <thead><tr><th>#</th><th>Label</th><th>Probability</th></tr></thead>
                    <tbody>
                    {% for r in results %}
                        <tr><td>{{ loop.index }}</td><td>{{ r.label }}</td><td>{{ '%.4f'|format(r.probability) }}</td></tr>
                    {% endfor %}
                    </tbody>
                </table>
                <p>Latency: {{ latency_ms }} ms</p>
                {% if top_nutrition %}
                <div class=\"nutrition\">
                  <h3>Nutrition (Top Prediction: {{ top_label }})</h3>
                  <p><strong>Calories:</strong> {{ top_nutrition.calories if top_nutrition.calories is not none else 'N/A' }} kcal | <strong>Protein:</strong> {{ top_nutrition.protein }} g | <strong>Carbs:</strong> {{ top_nutrition.carbs }} g | <strong>Fat:</strong> {{ top_nutrition.fat }} g</p>
                  <p><strong>Good:</strong> {{ top_nutrition.good_aspects }}</p>
                  <p><strong>Bad:</strong> {{ top_nutrition.bad_aspects }}</p>
                  <p style=\"font-size:0.7em; color:#999;\">Disclaimer: Approximate values; not medical advice.</p>
                </div>
                {% endif %}
            </div>
        {% endif %}
    </body>
</html>
"""


@app.route('/', methods=['GET'])
def index() -> Any:
        return render_template_string(FORM_HTML)


@app.route('/web_predict', methods=['POST'])
def web_predict() -> Any:
        start = time.time()
        try:
                img_bytes = _extract_image_bytes()
                top_k = _validate_top_k(request.args.get('top_k', 5))
                results = predict_from_bytes(img_bytes, top_k=top_k)
                latency = round((time.time() - start) * 1000, 2)
                image_b64 = base64.b64encode(img_bytes).decode('utf-8')
                # For template, convert dict keys to attribute-style via SimpleNamespace or leave as dict (Jinja can handle dict)
                class RObj:
                        def __init__(self, d):
                                self.label = d['label']
                                self.probability = d['probability']
                top_label = results[0].get('label') if results else None
                top_nutrition = get_food_info(top_label) if top_label else None
                return render_template_string(FORM_HTML, results=[RObj(r) for r in results], image_b64=image_b64, latency_ms=latency, top_nutrition=top_nutrition, top_label=top_label)
        except Exception as e:
                return render_template_string(FORM_HTML + f"<p style='color:red;'>Error: {e}</p>")


@app.route('/food_classes', methods=['GET'])
def food_classes() -> Any:
    return jsonify(CLASS_NAMES)


@app.route('/health', methods=['GET'])
def health() -> Any:
    return jsonify({"status": "ok"})


@app.route('/labels', methods=['GET'])
def labels() -> Any:
    return jsonify({"count": len(CLASS_NAMES), "labels": CLASS_NAMES})


def _extract_image_bytes() -> bytes:
    if 'file' in request.files:
        f = request.files['file']
        filename = secure_filename(f.filename)
        data = f.read()
        if not data:
            raise ValueError("Uploaded file is empty")
        # Extension validation
        allowed_ext = {'.png', '.jpg', '.jpeg'}
        _, ext = os.path.splitext(filename.lower())
        if ext not in allowed_ext:
            raise ValueError(f"Unsupported file type '{ext}'. Allowed: {', '.join(sorted(allowed_ext))}")
        # Quick magic byte check (optional)
        if data[:2] == b'\xff\xd8':
            pass  # JPEG SOI
        elif data[:8].startswith(b'\x89PNG'):
            pass  # PNG signature
        else:
            # Not strictly blocking: could still be accepted if extension fine; choose to be lenient
            pass
        return data
    # JSON base64 path
    if request.is_json:
        body: Dict[str, Any] = request.get_json(force=True)
        if 'image_base64' in body:
            try:
                return base64.b64decode(body['image_base64'])
            except Exception as e:
                raise ValueError(f"Invalid base64 image data: {e}")
        if 'image_bytes' in body:
            # Assuming it's already base64 encoded string of raw bytes
            try:
                return base64.b64decode(body['image_bytes'])
            except Exception as e:
                raise ValueError(f"Invalid base64 image_bytes: {e}")
    raise ValueError("No image provided. Use multipart form with 'file' or JSON with 'image_base64'.")


@app.route('/predict', methods=['POST'])
def predict_endpoint() -> Any:
    start = time.time()
    top_k = _validate_top_k(request.args.get('top_k', 5))
    try:
        image_bytes = _extract_image_bytes()
        results = predict_from_bytes(image_bytes, top_k=top_k)
        latency = time.time() - start
        top_label = results[0]['label'] if results else None
        include_nutrition = request.args.get('include_nutrition', 'true').lower() in {'1','true','yes'}
        payload = {
            'top_k': top_k,
            'predictions': results,
            'latency_ms': round(latency * 1000, 2)
        }
        if include_nutrition and top_label:
            payload['top_nutrition'] = get_food_info(top_label)
            payload['top_label'] = top_label
        return jsonify(payload)
    except Exception as e:
        print(f"[ERROR] /predict failed: {e}")
        return jsonify({'error': str(e)}), 400


@app.route('/nutrition/<label>', methods=['GET'])
def nutrition_label(label: str) -> Any:
    info = get_food_info(label)
    return jsonify({'label': label, 'nutrition': info})


def split_image_into_grid(image_bytes: bytes, grid_size: int = 2, overlap: float = 0.2) -> List[bytes]:
    """
    Split an image into overlapping grid regions for multi-food detection.
    
    Args:
        image_bytes: Raw image bytes
        grid_size: Number of divisions per dimension (2 = 2x2 grid = 4 regions)
        overlap: Percentage of overlap between regions (0.2 = 20%)
    
    Returns:
        List of image bytes for each region
    """
    img = Image.open(io.BytesIO(image_bytes))
    width, height = img.size
    
    # Calculate step size with overlap
    step_width = width // grid_size
    step_height = height // grid_size
    overlap_width = int(step_width * overlap)
    overlap_height = int(step_height * overlap)
    
    regions = []
    
    # Also include the full image as first region
    full_img_bytes = io.BytesIO()
    img.save(full_img_bytes, format=img.format or 'JPEG')
    regions.append(full_img_bytes.getvalue())
    
    # Create grid regions with overlap
    for i in range(grid_size):
        for j in range(grid_size):
            left = max(0, i * step_width - overlap_width)
            top = max(0, j * step_height - overlap_height)
            right = min(width, (i + 1) * step_width + overlap_width)
            bottom = min(height, (j + 1) * step_height + overlap_height)
            
            # Crop the region
            region = img.crop((left, top, right, bottom))
            
            # Convert to bytes
            region_bytes = io.BytesIO()
            region.save(region_bytes, format=img.format or 'JPEG')
            regions.append(region_bytes.getvalue())
    
    return regions


def aggregate_predictions(all_predictions: List[List[Dict]], confidence_threshold: float = 0.3) -> List[Dict]:
    """
    Aggregate predictions from multiple image regions and remove duplicates.
    
    Args:
        all_predictions: List of prediction lists from different regions
        confidence_threshold: Minimum confidence to consider a prediction
    
    Returns:
        List of unique food items with their highest confidence scores
    """
    food_scores = {}  # {label: max_probability}
    
    for predictions in all_predictions:
        for pred in predictions:
            label = pred['label']
            prob = pred['probability']
            
            # Only consider predictions above threshold
            if prob >= confidence_threshold:
                # Keep the highest probability for each food
                if label not in food_scores or prob > food_scores[label]:
                    food_scores[label] = prob
    
    # Convert back to list and sort by probability
    aggregated = [
        {'label': label, 'probability': prob}
        for label, prob in food_scores.items()
    ]
    aggregated.sort(key=lambda x: x['probability'], reverse=True)
    
    return aggregated


@app.route('/predict_multi', methods=['POST'])
def predict_multi_endpoint() -> Any:
    """
    Multi-food detection endpoint using grid-based analysis.
    """
    start = time.time()
    top_k = _validate_top_k(request.args.get('top_k', 5))
    grid_size = int(request.args.get('grid_size', 2))  # 2x2 grid by default
    confidence_threshold = float(request.args.get('confidence_threshold', 0.3))
    
    try:
        image_bytes = _extract_image_bytes()
        
        # Split image into regions
        regions = split_image_into_grid(image_bytes, grid_size=grid_size)
        print(f"[MULTI] Split image into {len(regions)} regions (including full image)")
        
        # Predict on each region
        all_predictions = []
        for idx, region_bytes in enumerate(regions):
            region_predictions = predict_from_bytes(region_bytes, top_k=top_k)
            all_predictions.append(region_predictions)
            print(f"[MULTI] Region {idx}: Top prediction = {region_predictions[0]['label']} ({region_predictions[0]['probability']:.3f})")
        
        # Aggregate and deduplicate predictions
        unique_foods = aggregate_predictions(all_predictions, confidence_threshold)
        print(f"[MULTI] Detected {len(unique_foods)} unique food items")
        
        latency = time.time() - start
        
        # Get nutrition for all detected foods
        foods_with_nutrition = []
        for food in unique_foods:
            food_data = {
                'label': food['label'],
                'probability': food['probability'],
                'nutrition': get_food_info(food['label'])
            }
            foods_with_nutrition.append(food_data)
        
        # Calculate combined nutrition
        total_nutrition = {
            'calories': 0,
            'protein': 0,
            'fat': 0,
            'carbs': 0
        }
        
        for food in foods_with_nutrition:
            if food['nutrition'] and food['nutrition'].get('calories'):
                total_nutrition['calories'] += food['nutrition']['calories']
                total_nutrition['protein'] += food['nutrition']['protein']
                total_nutrition['fat'] += food['nutrition']['fat']
                total_nutrition['carbs'] += food['nutrition']['carbs']
        
        payload = {
            'foods_detected': len(unique_foods),
            'foods': foods_with_nutrition,
            'total_nutrition': total_nutrition,
            'latency_ms': round(latency * 1000, 2),
            'grid_size': grid_size,
            'regions_analyzed': len(regions)
        }
        
        return jsonify(payload)
        
    except Exception as e:
        print(f"[ERROR] /predict_multi failed: {e}")
        return jsonify({'error': str(e)}), 400


if __name__ == '__main__':
    host = os.getenv('HOST', '0.0.0.0')
    port = int(os.getenv('PORT', '8000'))
    debug = os.getenv('DEBUG', 'false').lower() in {'1', 'true', 'yes'}
    app.run(host=host, port=port, debug=debug)
