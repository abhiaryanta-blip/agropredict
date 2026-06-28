import os
import io
import json
import glob
import shutil
import threading
from datetime import datetime
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import joblib
import numpy as np
import pandas as pd
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)

# ─── Paths ────────────────────────────────────────────────────────────────────
BASE_DIR          = os.path.dirname(os.path.abspath(__file__))
SCALER_PATH       = os.path.join(BASE_DIR, "saved_models", "scaler.pkl")
RF_MODEL_PATH     = os.path.join(BASE_DIR, "saved_models", "rf_model.pkl")
KMEANS_MODEL_PATH = os.path.join(BASE_DIR, "saved_models", "kmeans_model.pkl")
DATASET_DIR       = os.path.join(BASE_DIR, "datasets")
DATASET_PATH      = os.path.join(DATASET_DIR, "crop_data.csv")
BACKUP_DIR        = os.path.join(BASE_DIR, "backup", "datasets")
CROP_IMAGES_DIR   = os.path.join(BASE_DIR, "crop_images")
CROP_MAP_PATH     = os.path.join(CROP_IMAGES_DIR, "crop_images.json")
TRAIN_STATE_PATH  = os.path.join(BASE_DIR, "training_state.json")
MODEL_META_PATH   = os.path.join(BASE_DIR, "saved_models", "model_meta.json")

# Required CSV columns (original Kaggle column names)
REQUIRED_COLUMNS = {"N", "P", "K", "temperature", "humidity", "ph", "rainfall", "label"}

# ─── Ensure directories exist ──────────────────────────────────────────────────
for _d in [DATASET_DIR, BACKUP_DIR, CROP_IMAGES_DIR, os.path.join(BASE_DIR, "saved_models")]:
    os.makedirs(_d, exist_ok=True)

# ─── Model loading ─────────────────────────────────────────────────────────────
scaler     = None
rf_model   = None
kmeans_model = None


def load_models():
    global scaler, rf_model, kmeans_model
    if os.path.exists(SCALER_PATH) and os.path.exists(RF_MODEL_PATH) and os.path.exists(KMEANS_MODEL_PATH):
        try:
            scaler       = joblib.load(SCALER_PATH)
            rf_model     = joblib.load(RF_MODEL_PATH)
            kmeans_model = joblib.load(KMEANS_MODEL_PATH)
            print("Models and scaler loaded successfully.")
        except Exception as e:
            print(f"Error loading models: {e}")
    else:
        print("Model files not found. Please run train_model.py first.")


# Initial load
load_models()

# ─── Training state helpers ────────────────────────────────────────────────────
_training_lock = threading.Lock()


def _get_train_state():
    if os.path.exists(TRAIN_STATE_PATH):
        try:
            with open(TRAIN_STATE_PATH, "r") as f:
                return json.load(f)
        except Exception:
            pass
    return {"status": "idle", "logs": [], "accuracy": None, "started_at": None, "finished_at": None}


def _save_train_state(state):
    with open(TRAIN_STATE_PATH, "w") as f:
        json.dump(state, f)


def _append_log(state, message):
    ts = datetime.now().strftime("%H:%M:%S")
    state["logs"].append(f"[{ts}] {message}")
    _save_train_state(state)


# ─── Model meta helpers ────────────────────────────────────────────────────────
def _get_model_meta():
    if os.path.exists(MODEL_META_PATH):
        try:
            with open(MODEL_META_PATH, "r") as f:
                return json.load(f)
        except Exception:
            pass
    return {}


def _save_model_meta(meta):
    with open(MODEL_META_PATH, "w") as f:
        json.dump(meta, f)


# ─── Crop image map helpers ────────────────────────────────────────────────────
def _load_crop_map():
    if os.path.exists(CROP_MAP_PATH):
        try:
            with open(CROP_MAP_PATH, "r") as f:
                return json.load(f)
        except Exception:
            pass
    return {}


def _save_crop_map(m):
    with open(CROP_MAP_PATH, "w") as f:
        json.dump(m, f)


# ══════════════════════════════════════════════════════════════════════════════
#  EXISTING ENDPOINT — preserved exactly, no modification
# ══════════════════════════════════════════════════════════════════════════════

@app.route("/predict", methods=["POST"])
def predict():
    global scaler, rf_model, kmeans_model

    # Reload models if not loaded yet
    if scaler is None or rf_model is None or kmeans_model is None:
        load_models()
        if scaler is None or rf_model is None or kmeans_model is None:
            return jsonify({"error": "Models not loaded/trained yet. Please run train_model.py."}), 500

    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "No JSON payload provided"}), 400

    # Extract parameters and validate
    required_params = ["nitrogen", "fosfor", "kalium", "suhu", "kelembaban", "ph", "curah_hujan"]
    for param in required_params:
        if param not in data:
            return jsonify({"error": f"Missing parameter: {param}"}), 400
        try:
            float(data[param])
        except ValueError:
            return jsonify({"error": f"Parameter {param} must be a number"}), 400

    try:
        # Prepare input features
        features = [
            float(data["nitrogen"]),
            float(data["fosfor"]),
            float(data["kalium"]),
            float(data["suhu"]),
            float(data["kelembaban"]),
            float(data["ph"]),
            float(data["curah_hujan"])
        ]

        # Reshape for prediction
        features_arr = np.array(features).reshape(1, -1)

        # Scale features
        features_scaled = scaler.transform(features_arr)

        # Predict crop (Random Forest)
        rf_pred = rf_model.predict(features_scaled)[0]

        # Predict cluster (K-Means)
        kmeans_pred = kmeans_model.predict(features_scaled)[0]
        # Map cluster 0, 1, 2 to 1, 2, 3 to match database PK
        cluster_id = int(kmeans_pred) + 1

        return jsonify({
            "hasil_rf": str(rf_pred),
            "cluster_id": cluster_id
        })

    except Exception as e:
        return jsonify({"error": f"Prediction failed: {str(e)}"}), 500


# ══════════════════════════════════════════════════════════════════════════════
#  DATASET MANAGEMENT ENDPOINTS (NEW — admin use only via Laravel proxy)
# ══════════════════════════════════════════════════════════════════════════════

# ── Upload CSV dataset ──────────────────────────────────────────────────────
@app.route("/dataset/upload", methods=["POST"])
def dataset_upload():
    if "file" not in request.files:
        return jsonify({"success": False, "message": "No file provided."}), 400

    file = request.files["file"]
    if not file.filename.lower().endswith(".csv"):
        return jsonify({"success": False, "message": "Only CSV files are accepted."}), 400

    try:
        content = file.read()
        df = pd.read_csv(io.BytesIO(content))
    except Exception as e:
        return jsonify({"success": False, "message": f"Could not parse CSV: {str(e)}"}), 400

    # Validate required columns
    cols = set(df.columns.tolist())
    missing = REQUIRED_COLUMNS - cols
    if missing:
        return jsonify({
            "success": False,
            "message": f"Missing required columns: {', '.join(sorted(missing))}. "
                       f"Required: {', '.join(sorted(REQUIRED_COLUMNS))}"
        }), 422

    # Backup existing dataset
    backup_name = None
    if os.path.exists(DATASET_PATH):
        ts = datetime.now().strftime("%Y%m%d_%H%M%S")
        backup_name = f"crop_data_{ts}.csv"
        shutil.copy2(DATASET_PATH, os.path.join(BACKUP_DIR, backup_name))

    # Save new dataset
    df.to_csv(DATASET_PATH, index=False)

    return jsonify({
        "success": True,
        "message": "Dataset uploaded successfully.",
        "rows": len(df),
        "columns": df.columns.tolist(),
        "backup": backup_name
    })


# ── Dataset statistics ──────────────────────────────────────────────────────
@app.route("/dataset/stats", methods=["GET"])
def dataset_stats():
    if not os.path.exists(DATASET_PATH):
        return jsonify({"exists": False, "message": "No dataset found. Please upload a CSV dataset."})

    try:
        df   = pd.read_csv(DATASET_PATH)
        stat = os.stat(DATASET_PATH)
        size_kb    = round(stat.st_size / 1024, 2)
        upload_ts  = datetime.fromtimestamp(stat.st_mtime).isoformat()
        classes    = int(df["label"].nunique()) if "label" in df.columns else 0
        class_list = sorted(df["label"].unique().tolist()) if "label" in df.columns else []
        backups    = sorted(os.listdir(BACKUP_DIR), reverse=True)[:5]

        return jsonify({
            "exists": True,
            "total_records": len(df),
            "total_columns": len(df.columns),
            "total_classes": classes,
            "class_list": class_list,
            "size_kb": size_kb,
            "upload_date": upload_ts,
            "columns": df.columns.tolist(),
            "recent_backups": backups
        })
    except Exception as e:
        return jsonify({"exists": False, "message": str(e)}), 500


# ── Dataset preview ─────────────────────────────────────────────────────────
@app.route("/dataset/preview", methods=["GET"])
def dataset_preview():
    if not os.path.exists(DATASET_PATH):
        return jsonify({"success": False, "message": "No dataset found."}), 404

    try:
        df       = pd.read_csv(DATASET_PATH)
        page     = int(request.args.get("page", 1))
        per_page = int(request.args.get("per_page", 50))
        search   = request.args.get("search", "").strip().lower()
        sort_col = request.args.get("sort", None)
        sort_dir = request.args.get("dir", "asc")

        if search and "label" in df.columns:
            df = df[df["label"].str.lower().str.contains(search, na=False)]

        if sort_col and sort_col in df.columns:
            df = df.sort_values(sort_col, ascending=(sort_dir == "asc"))

        total   = len(df)
        start   = (page - 1) * per_page
        page_df = df.iloc[start:start + per_page]

        return jsonify({
            "success":  True,
            "total":    total,
            "page":     page,
            "per_page": per_page,
            "columns":  df.columns.tolist(),
            "rows":     page_df.where(pd.notnull(page_df), None).to_dict(orient="records")
        })
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


# ── Delete a dataset row ─────────────────────────────────────────────────────
@app.route("/dataset/row/<int:row_index>", methods=["DELETE"])
def dataset_delete_row(row_index):
    if not os.path.exists(DATASET_PATH):
        return jsonify({"success": False, "message": "No dataset found."}), 404

    try:
        df = pd.read_csv(DATASET_PATH)
        if row_index < 0 or row_index >= len(df):
            return jsonify({"success": False, "message": "Row index out of bounds."}), 400
        df = df.drop(index=row_index).reset_index(drop=True)
        df.to_csv(DATASET_PATH, index=False)
        return jsonify({"success": True, "message": f"Row {row_index} deleted.", "total_records": len(df)})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


# ── Retrain model (background thread) ───────────────────────────────────────
def _do_retrain():
    """Retrain RF + KMeans using the local active dataset."""
    global scaler, rf_model, kmeans_model

    from sklearn.preprocessing import StandardScaler
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.cluster import KMeans

    state = _get_train_state()
    state.update({"status": "running", "logs": [], "accuracy": None,
                  "started_at": datetime.now().isoformat(), "finished_at": None})
    _save_train_state(state)

    try:
        _append_log(state, "Loading dataset...")
        df = pd.read_csv(DATASET_PATH)
        _append_log(state, f"Dataset loaded: {len(df)} records, {df['label'].nunique()} classes.")

        # Rename columns — same mapping as original train_model.py
        df = df.rename(columns={
            "N": "nitrogen", "P": "fosfor", "K": "kalium",
            "temperature": "suhu", "humidity": "kelembaban",
            "ph": "ph", "rainfall": "curah_hujan", "label": "label_tanaman"
        })

        _append_log(state, "Pre-processing data...")
        feature_cols = ["nitrogen", "fosfor", "kalium", "suhu", "kelembaban", "ph", "curah_hujan"]
        X = df[feature_cols]
        y = df["label_tanaman"]

        _append_log(state, "Scaling features with StandardScaler...")
        sc = StandardScaler()
        X_scaled = sc.fit_transform(X)

        _append_log(state, "Training Random Forest Classifier (100 estimators)...")
        rf = RandomForestClassifier(n_estimators=100, random_state=42)
        rf.fit(X_scaled, y)
        accuracy = round(rf.score(X_scaled, y) * 100, 2)
        _append_log(state, f"Random Forest Training Accuracy: {accuracy}%")

        _append_log(state, "Training K-Means Clustering (3 clusters)...")
        km = KMeans(n_clusters=3, random_state=42, n_init=10)
        km.fit(X_scaled)
        _append_log(state, "K-Means clustering trained successfully.")

        _append_log(state, "Saving models to saved_models/ directory...")
        joblib.dump(sc, SCALER_PATH)
        joblib.dump(rf, RF_MODEL_PATH)
        joblib.dump(km, KMEANS_MODEL_PATH)

        # Hot-swap in-memory models
        scaler       = sc
        rf_model     = rf
        kmeans_model = km

        # Persist model metadata
        _save_model_meta({
            "model_name":     "Random Forest + K-Means",
            "accuracy":       accuracy,
            "training_date":  datetime.now().isoformat(),
            "total_records":  len(df),
            "total_classes":  int(y.nunique()),
            "dataset_version": os.path.basename(DATASET_PATH)
        })

        _append_log(state, "Models saved successfully.")
        _append_log(state, f"✅ Training complete. Accuracy: {accuracy}%")
        state.update({"status": "done", "accuracy": accuracy, "finished_at": datetime.now().isoformat()})
        _save_train_state(state)

    except Exception as e:
        _append_log(state, f"❌ Training failed: {str(e)}")
        state.update({"status": "error", "finished_at": datetime.now().isoformat()})
        _save_train_state(state)


@app.route("/dataset/retrain", methods=["POST"])
def dataset_retrain():
    if not os.path.exists(DATASET_PATH):
        return jsonify({"success": False, "message": "No dataset found. Upload a CSV first."}), 404

    with _training_lock:
        state = _get_train_state()
        if state.get("status") == "running":
            return jsonify({"success": False, "message": "Training already in progress."}), 409

    threading.Thread(target=_do_retrain, daemon=True).start()
    return jsonify({"success": True, "message": "Training started."})


@app.route("/dataset/retrain/status", methods=["GET"])
def dataset_retrain_status():
    return jsonify(_get_train_state())


# ── Model information ────────────────────────────────────────────────────────
@app.route("/model/info", methods=["GET"])
def model_info():
    meta = _get_model_meta()
    model_exists = all(os.path.exists(p) for p in [SCALER_PATH, RF_MODEL_PATH, KMEANS_MODEL_PATH])

    ds_stats = {}
    if os.path.exists(DATASET_PATH):
        try:
            df = pd.read_csv(DATASET_PATH)
            st = os.stat(DATASET_PATH)
            ds_stats = {
                "total_records": len(df),
                "total_classes": int(df["label"].nunique()) if "label" in df.columns else 0,
                "size_kb":       round(st.st_size / 1024, 2),
                "upload_date":   datetime.fromtimestamp(st.st_mtime).isoformat()
            }
        except Exception:
            pass

    return jsonify({
        "model_exists":    model_exists,
        "model_name":      meta.get("model_name", "Random Forest + K-Means"),
        "accuracy":        meta.get("accuracy"),
        "training_date":   meta.get("training_date"),
        "total_records":   meta.get("total_records", ds_stats.get("total_records")),
        "total_classes":   meta.get("total_classes", ds_stats.get("total_classes")),
        "dataset_version": meta.get("dataset_version", "crop_data.csv"),
        "dataset":         ds_stats
    })


# ── Crop image management ────────────────────────────────────────────────────
ALLOWED_IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".gif", ".webp"}


@app.route("/crops/images", methods=["GET"])
def crops_images_list():
    crop_map   = _load_crop_map()
    class_list = []
    if os.path.exists(DATASET_PATH):
        try:
            df = pd.read_csv(DATASET_PATH)
            if "label" in df.columns:
                class_list = sorted(df["label"].unique().tolist())
        except Exception:
            pass

    result = [{"crop": c, "image_file": crop_map.get(c), "has_image": c in crop_map} for c in class_list]
    for c, f in crop_map.items():
        if c not in class_list:
            result.append({"crop": c, "image_file": f, "has_image": True})

    return jsonify({"success": True, "crops": result, "map": crop_map})


@app.route("/crops/image", methods=["POST"])
def crops_image_upload():
    if "file" not in request.files:
        return jsonify({"success": False, "message": "No file provided."}), 400
    if "crop" not in request.form:
        return jsonify({"success": False, "message": "crop label required."}), 400

    crop_label = request.form["crop"].strip().lower().replace(" ", "_")
    file       = request.files["file"]
    ext        = os.path.splitext(secure_filename(file.filename))[1].lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        return jsonify({"success": False, "message": f"Unsupported image type: {ext}"}), 400

    filename  = f"{crop_label}{ext}"
    file.save(os.path.join(CROP_IMAGES_DIR, filename))
    crop_map  = _load_crop_map()
    crop_map[crop_label] = filename
    _save_crop_map(crop_map)

    return jsonify({"success": True, "message": f"Image for '{crop_label}' saved.", "filename": filename})


@app.route("/crops/image/<filename>", methods=["GET"])
def crops_image_serve(filename):
    return send_from_directory(CROP_IMAGES_DIR, filename)


# ══════════════════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    # Run the Flask app on all interfaces so it can be accessed from a phone
    app.run(host="0.0.0.0", port=5000, debug=True)
