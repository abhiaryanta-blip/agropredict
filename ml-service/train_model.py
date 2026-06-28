import os
import glob
import kagglehub
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.cluster import KMeans
import joblib

def main():
    print("Downloading dataset from Kaggle...")
    # Download latest version
    path = kagglehub.dataset_download("atharvaingle/crop-recommendation-dataset")
    print(f"Path to dataset files: {path}")

    # Find the CSV file in the downloaded path
    csv_files = glob.glob(os.path.join(path, "*.csv"))
    if not csv_files:
        raise FileNotFoundError(f"No CSV file found in {path}")
    
    csv_path = csv_files[0]
    print(f"Loading dataset from: {csv_path}")
    df = pd.read_csv(csv_path)

    # Rename columns as requested
    df = df.rename(columns={
        'N': 'nitrogen',
        'P': 'fosfor',
        'K': 'kalium',
        'temperature': 'suhu',
        'humidity': 'kelembaban',
        'ph': 'ph',
        'rainfall': 'curah_hujan',
        'label': 'label_tanaman'
    })

    print("Pre-processing data...")
    feature_cols = ['nitrogen', 'fosfor', 'kalium', 'suhu', 'kelembaban', 'ph', 'curah_hujan']
    X = df[feature_cols]
    y = df['label_tanaman']

    # Scale the features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    print("Training Random Forest Classifier...")
    rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
    rf_model.fit(X_scaled, y)
    print(f"Random Forest Training Accuracy: {rf_model.score(X_scaled, y):.4f}")

    print("Training K-Means Clustering...")
    kmeans_model = KMeans(n_clusters=3, random_state=42, n_init=10)
    kmeans_model.fit(X_scaled)
    print("K-Means clustering trained successfully.")

    # Create saved_models directory if not exists
    os.makedirs("saved_models", exist_ok=True)

    # Save models and scaler
    joblib.dump(scaler, os.path.join("saved_models", "scaler.pkl"))
    joblib.dump(rf_model, os.path.join("saved_models", "rf_model.pkl"))
    joblib.dump(kmeans_model, os.path.join("saved_models", "kmeans_model.pkl"))
    print("Models saved in saved_models/ directory successfully.")

if __name__ == "__main__":
    main()
