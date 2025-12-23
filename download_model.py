import os
import requests
from tqdm import tqdm

MODEL_PATH = 'food_101_resnet50.pth'
MODEL_URL = 'https://github.com/nandhubabu/Food-Classification/releases/download/v1.0/food_101_resnet50.pth'

def download_model():
    """Download the model file from GitHub Releases if it doesn't exist."""
    if os.path.exists(MODEL_PATH):
        print(f"Model file already exists: {MODEL_PATH}")
        return
    
    print(f"Downloading model from {MODEL_URL}...")
    try:
        response = requests.get(MODEL_URL, stream=True)
        response.raise_for_status()
        
        total_size = int(response.headers.get('content-length', 0))
        
        with open(MODEL_PATH, 'wb') as f:
            if total_size == 0:
                f.write(response.content)
            else:
                downloaded = 0
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:
                        f.write(chunk)
                        downloaded += len(chunk)
                        done = int(50 * downloaded / total_size)
                        print(f"\rDownloading: [{'=' * done}{' ' * (50-done)}] {downloaded}/{total_size} bytes", end='')
        
        print(f"\nModel downloaded successfully to {MODEL_PATH}")
    except Exception as e:
        print(f"Error downloading model: {e}")
        if os.path.exists(MODEL_PATH):
            os.remove(MODEL_PATH)
        raise

if __name__ == '__main__':
    download_model()
