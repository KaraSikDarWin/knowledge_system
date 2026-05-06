from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
import numpy as np
import joblib
import tensorflow as tf
import os
from django.conf import settings

BASE_DIR = settings.BASE_DIR
MODEL_PATH = os.path.join(BASE_DIR, 'ml', 'model.pkl')
NN_PATH = os.path.join(BASE_DIR, 'ml', 'neural_network.h5')

model_components = None
neural_network = None
model_loaded = False


def load_model():
    global model_components, neural_network, model_loaded

    if not os.path.exists(MODEL_PATH) or not os.path.exists(NN_PATH):
        print("Model files not found")
        return False

    try:
        model_components = joblib.load(MODEL_PATH)
        neural_network = tf.keras.models.load_model(NN_PATH)
        model_loaded = True
        print("✅ Neural network loaded")
        print("Features:", model_components["feature_columns"])
        print("Genres:", model_components["classes"])
        return True

    except Exception as e:
        print("Error loading model:", e)
        model_loaded = False
        return False


load_model()


def predict_internal(features):
    scaler = model_components["scaler"]
    features_scaled = scaler.transform([features])
    probabilities = neural_network.predict(features_scaled, verbose=0)[0]
    classes = model_components["classes"]
    results = []
    for idx in np.argsort(probabilities)[::-1]:
        results.append({
            "genre": classes[idx],
            "probability": float(probabilities[idx])
        })
    return results


@api_view(['GET'])
def health_check(request):
    return Response({
        "status": "ok",
        "model_loaded": model_loaded,
        "features_count": len(model_components["feature_columns"]) if model_components else 0,
        "genres_count": len(model_components["classes"]) if model_components else 0
    })


@api_view(['POST'])
def predict_genre(request):
    if not model_loaded:
        return Response(
            {"error": "Model not loaded"},
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )
    data = request.data
    features_dict = data.get("features", data)

    if not isinstance(features_dict, dict):
        return Response(
            {"error": "Invalid input format"},
            status=status.HTTP_400_BAD_REQUEST
        )
    required_features = model_components["feature_columns"]
    features = []

    try:
        for feat in required_features:
            value = float(features_dict.get(feat, 0))
            features.append(value)
    except ValueError:
        return Response(
            {"error": "Invalid feature value"},
            status=status.HTTP_400_BAD_REQUEST
        )
    predictions = predict_internal(features)
    return Response({
        "success": True,
        "predictions": predictions[:5]
    })


@api_view(['GET'])
def get_model_info(request):
    if not model_loaded:
        return Response({
            "loaded": False
        })

    return Response({
        "loaded": True,
        "features": model_components["feature_columns"],
        "classes": model_components["classes"],
        "accuracy": model_components.get("accuracy", 0)

    })

