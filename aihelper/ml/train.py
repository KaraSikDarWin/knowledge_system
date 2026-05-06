import pandas as pd
import numpy as np
import joblib
import os

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import classification_report

import tensorflow as tf
from tensorflow.keras import layers
from tensorflow import keras


FEATURE_COLUMNS = [
    'danceability','energy','speechiness','acousticness',
    'instrumentalness','loudness','valence','liveness',
    'popularity','tempo'
]

def train_and_save_model():

    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_path = os.path.join(base_dir, "synthetic_dataset.csv")

    df = pd.read_csv(data_path)

    X = df[FEATURE_COLUMNS].values
    y = df["track_genre"].values

    label_encoder = LabelEncoder()
    y = label_encoder.fit_transform(y)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=42
    )

    scaler = StandardScaler()

    X_train = scaler.fit_transform(X_train)
    X_test = scaler.transform(X_test)

    model = keras.Sequential([
        layers.Dense(64, activation="relu", input_shape=(X_train.shape[1],)),
        layers.Dropout(0.2),

        layers.Dense(32, activation="relu"),
        layers.Dropout(0.2),

        layers.Dense(len(label_encoder.classes_), activation="softmax")
    ])

    model.compile(
        optimizer="adam",
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"]
    )

    model.fit(
        X_train,
        y_train,
        epochs=40,
        batch_size=64,
        validation_split=0.2,
        verbose=1
    )

    loss, acc = model.evaluate(X_test, y_test)

    print("Accuracy:", acc)

    y_pred = np.argmax(model.predict(X_test), axis=1)

    print(classification_report(y_test, y_pred, target_names=label_encoder.classes_))

    model.save(os.path.join(base_dir, "neural_network.h5"))

    joblib.dump({
        "scaler": scaler,
        "label_encoder": label_encoder,
        "feature_columns": FEATURE_COLUMNS,
        "classes": label_encoder.classes_,
        "accuracy": acc
    }, os.path.join(base_dir, "model.pkl"))

    print("Model saved")


if __name__ == "__main__":
    train_and_save_model()