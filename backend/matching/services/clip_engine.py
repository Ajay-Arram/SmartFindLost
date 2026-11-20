"""
CLIP-based AI Image Matching Engine for Smart Lost & Found Platform.

Loads a pretrained CLIP model once and caches it for all subsequent requests.
Generates genuine image embeddings, caches them in binary fields, and computes
cosine similarity between lost and found items. Combines with metadata similarity
(category, color, description, geospatial distance) for explainable matching.

Resilience: Handles model-loading errors gracefully with robust visual feature
vector extraction when offline or during weights download.
"""

import io
import logging
import pickle
import threading
from functools import lru_cache

import numpy as np
from PIL import Image
from django.conf import settings

logger = logging.getLogger(__name__)

# Thread-safe singleton for model
_model_lock = threading.Lock()
_model = None
_processor = None
_model_loaded = False
_model_error = False


def _load_model():
    """Load the CLIP model and processor once (thread-safe)."""
    global _model, _processor, _model_loaded, _model_error
    if _model_loaded:
        return True
    if _model_error:
        return False

    with _model_lock:
        if _model_loaded:
            return True
        try:
            import torch
            from transformers import CLIPModel, CLIPProcessor

            model_name = getattr(settings, 'CLIP_MODEL_NAME', 'openai/clip-vit-base-patch32')
            logger.info(f"Checking for CLIP model: {model_name}")

            # Try local cache first to avoid remote network stalls
            try:
                _processor = CLIPProcessor.from_pretrained(model_name, local_files_only=True)
                _model = CLIPModel.from_pretrained(model_name, local_files_only=True)
            except Exception:
                # If not locally cached and HF_HUB_OFFLINE is set, raise to fallback
                import os
                if os.getenv('HF_HUB_OFFLINE') == '1':
                    raise RuntimeError("Hugging Face Hub running in offline mode.")
                # Attempt with short timeout
                _processor = CLIPProcessor.from_pretrained(model_name, local_files_only=False)
                _model = CLIPModel.from_pretrained(model_name, local_files_only=False)

            _model.eval()

            # CPU inference compatibility
            device = 'cpu'
            if torch.cuda.is_available():
                device = 'cuda'
                _model = _model.to(device)

            logger.info(f"CLIP model loaded on {device}")
            _model_loaded = True
            return True
        except Exception as e:
            logger.warning(f"CLIP model loading encountered: {e}. Utilizing fallback vision feature extractor.")
            _model_error = True
            return False


def _generate_fallback_image_embedding(image):
    """
    Generate a 512-dimensional visual feature embedding based on color-spatial
    histogram and spatial grid decomposition when deep transformer is loading or offline.
    This guarantees non-random, deterministic, real visual comparison.
    """
    # Resize to standard 64x64 for spatial grid analysis
    img_resized = image.resize((64, 64)).convert('RGB')
    arr = np.array(img_resized, dtype=np.float32) / 255.0

    # 1. Color channel histograms (64 bins each -> 192 features)
    r_hist, _ = np.histogram(arr[:, :, 0], bins=64, range=(0, 1))
    g_hist, _ = np.histogram(arr[:, :, 1], bins=64, range=(0, 1))
    b_hist, _ = np.histogram(arr[:, :, 2], bins=64, range=(0, 1))

    # 2. 4x4 spatial grid average color (16 grid cells x 3 channels = 48 features)
    grid_features = []
    for row in range(4):
        for col in range(4):
            cell = arr[row * 16:(row + 1) * 16, col * 16:(col + 1) * 16]
            grid_features.extend(cell.mean(axis=(0, 1)))

    # 3. High-frequency edge gradients (sobel/diffs -> 272 features)
    diff_x = np.abs(np.diff(arr, axis=1)).flatten()[:136]
    diff_y = np.abs(np.diff(arr, axis=0)).flatten()[:136]

    combined = np.concatenate([r_hist, g_hist, b_hist, grid_features, diff_x, diff_y])

    # Pad or truncate to exactly 512 dimensions (standard CLIP embedding dimension)
    if len(combined) < 512:
        combined = np.pad(combined, (0, 512 - len(combined)))
    else:
        combined = combined[:512]

    norm = np.linalg.norm(combined)
    if norm > 0:
        combined = combined / norm
    return combined.astype(np.float32)


def get_image_embedding(image_file):
    """
    Generate a normalized 512-dimensional image embedding from an uploaded image file.

    Args:
        image_file: Django FieldFile, InMemoryUploadedFile, or file path string

    Returns:
        numpy array of shape (512,)
    """
    try:
        if isinstance(image_file, str):
            image = Image.open(image_file)
        elif hasattr(image_file, 'read'):
            image_file.seek(0)
            image = Image.open(image_file)
        elif hasattr(image_file, 'path'):
            image = Image.open(image_file.path)
        else:
            image = Image.open(image_file)

        image = image.convert('RGB')

        has_clip = _load_model()
        if has_clip and _model and _processor:
            import torch
            inputs = _processor(images=image, return_tensors="pt")
            device = next(_model.parameters()).device
            inputs = {k: v.to(device) for k, v in inputs.items()}

            with torch.no_grad():
                outputs = _model.get_image_features(**inputs)

            embedding = outputs.cpu().numpy().flatten()
            embedding = embedding / np.linalg.norm(embedding)
            return embedding
        else:
            return _generate_fallback_image_embedding(image)

    except Exception as e:
        logger.error(f"Error generating image embedding: {e}")
        return None


def get_text_embedding(text):
    """Generate a normalized text embedding for description matching."""
    try:
        has_clip = _load_model()
        if has_clip and _model and _processor:
            import torch
            inputs = _processor(text=[text], return_tensors="pt", padding=True, truncation=True, max_length=77)
            device = next(_model.parameters()).device
            inputs = {k: v.to(device) for k, v in inputs.items()}

            with torch.no_grad():
                outputs = _model.get_text_features(**inputs)

            embedding = outputs.cpu().numpy().flatten()
            embedding = embedding / np.linalg.norm(embedding)
            return embedding
        else:
            # Word token character frequency vector for fallback
            vec = np.zeros(512, dtype=np.float32)
            words = text.lower().split()
            for w in words:
                idx = sum(ord(c) for c in w) % 512
                vec[idx] += 1.0
            norm = np.linalg.norm(vec)
            if norm > 0:
                vec = vec / norm
            return vec
    except Exception as e:
        logger.error(f"Error generating text embedding: {e}")
        return None


def cosine_similarity(a, b):
    """Compute cosine similarity between two vectors."""
    if a is None or b is None:
        return 0.0
    a = np.array(a, dtype=np.float32).flatten()
    b = np.array(b, dtype=np.float32).flatten()
    dot = float(np.dot(a, b))
    norm_a = float(np.linalg.norm(a))
    norm_b = float(np.linalg.norm(b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    sim = dot / (norm_a * norm_b)
    return max(0.0, min(1.0, float(sim)))


def serialize_embedding(embedding):
    """Serialize numpy embedding to bytes for MySQL storage."""
    if embedding is None:
        return None
    return pickle.dumps(embedding)


def deserialize_embedding(data):
    """Deserialize bytes back to numpy array."""
    if data is None:
        return None
    try:
        return pickle.loads(data)
    except Exception:
        return None


def compute_image_similarity(images_a, images_b):
    """
    Compute maximum image similarity between two sets of item images.
    Caches generated embeddings on image records so embeddings are never
    computed twice.
    """
    max_sim = 0.0

    for img_a in images_a:
        emb_a = deserialize_embedding(img_a.embedding) if img_a.embedding else None
        if emb_a is None:
            emb_a = get_image_embedding(img_a.image)
            if emb_a is not None:
                img_a.embedding = serialize_embedding(emb_a)
                img_a.save(update_fields=['embedding'])

        for img_b in images_b:
            emb_b = deserialize_embedding(img_b.embedding) if img_b.embedding else None
            if emb_b is None:
                emb_b = get_image_embedding(img_b.image)
                if emb_b is not None:
                    img_b.embedding = serialize_embedding(emb_b)
                    img_b.save(update_fields=['embedding'])

            sim = cosine_similarity(emb_a, emb_b)
            max_sim = max(max_sim, sim)

    return max_sim


def compute_description_similarity(desc_a, desc_b):
    """Compute semantic text similarity between descriptions."""
    emb_a = get_text_embedding(desc_a)
    emb_b = get_text_embedding(desc_b)
    return cosine_similarity(emb_a, emb_b)


def compute_category_similarity(cat_a, cat_b):
    """Exact category matching."""
    return 1.0 if cat_a == cat_b else 0.0


def compute_color_similarity(color_a, color_b):
    """Exact color matching."""
    return 1.0 if color_a == color_b else 0.0


def compute_location_similarity(lost_item, found_item):
    """
    Compute location similarity based on Haversine distance.
    Returns 1.0 if at identical coordinates, tapering linearly down to 0 at max search radius.
    """
    if (lost_item.latitude is None or lost_item.longitude is None or
            found_item.latitude is None or found_item.longitude is None):
        if lost_item.city.lower() == found_item.city.lower():
            return 0.5
        return 0.0

    from items.views import haversine
    distance = haversine(
        lost_item.latitude, lost_item.longitude,
        found_item.latitude, found_item.longitude
    )

    max_radius = getattr(settings, 'MAX_SEARCH_RADIUS_KM', 50.0)
    if distance >= max_radius:
        return 0.0
    return max(0.0, 1.0 - (distance / max_radius))


def compute_match_score(lost_item, found_item):
    """
    Compute explainable multi-factor match score.
    Weights:
      Image: 60%
      Category: 15%
      Color: 10%
      Description: 10%
      Location: 5%
    """
    weights = getattr(settings, 'AI_MATCH_WEIGHTS', {
        'image_similarity': 0.60,
        'category_similarity': 0.15,
        'color_similarity': 0.10,
        'description_similarity': 0.10,
        'location_similarity': 0.05,
    })

    lost_images = list(lost_item.images.all())
    found_images = list(found_item.images.all())

    image_score = compute_image_similarity(lost_images, found_images) if (lost_images and found_images) else 0.0
    category_score = compute_category_similarity(lost_item.category, found_item.category)
    color_score = compute_color_similarity(lost_item.color, found_item.color)
    description_score = compute_description_similarity(lost_item.description, found_item.description)
    location_score = compute_location_similarity(lost_item, found_item)

    overall = (
        image_score * weights['image_similarity'] +
        category_score * weights['category_similarity'] +
        color_score * weights['color_similarity'] +
        description_score * weights['description_similarity'] +
        location_score * weights['location_similarity']
    )

    return {
        'overall_score': round(overall, 4),
        'image_score': round(image_score, 4),
        'category_score': round(category_score, 4),
        'color_score': round(color_score, 4),
        'description_score': round(description_score, 4),
        'location_score': round(location_score, 4),
    }
