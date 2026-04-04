from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import os
from datetime import datetime
from pymongo import MongoClient

app = Flask(__name__)
CORS(app) # Allow dashboard to call this API

# MongoDB Connection (REPLACE with your own URI if you wish, or use local)
# Default connects to local MongoDB
# TO USE ATLAS: "mongodb+srv://user:pass@cluster.mongodb.net/test?retryWrites=true&w=majority"
MONGO_URI = "mongodb://localhost:27017/"
client = MongoClient(MONGO_URI)
db = client['SmartWasteDB']
history_collection = db['DetectionRecords']

# Mapping of labels (Alphabetical based on how they were trained)
RAW_CLASSES = ['E_Waste', 'Metal', 'Organic', 'Plastic', 'Trash']

# USER REQUEST: 1.Dry 2.wet 3.E-waste 4.Recyclable 5.other
# Mapping: E_Waste->E-waste, Metal->Dry, Organic->Wet, Plastic->Recyclable, Trash->Other
LABEL_MAP = {
    'E_Waste': 'E-waste',
    'Metal': 'Dry',
    'Organic': 'Wet',
    'Plastic': 'Recyclable',
    'Trash': 'Other'
}

model_path = r"c:\Users\punam\Downloads\smart waste management system\dataset\waste_model_best.h5"
model = tf.keras.models.load_model(model_path)

print("AI Backend Server Started!")

@app.route('/predict', methods=['POST'])
def predict():
    if 'image' not in request.files:
        return jsonify({"error": "No image provided"}), 400
    
    file = request.files['image']
    img_bytes = file.read()
    img = Image.open(io.BytesIO(img_bytes)).convert('RGB')
    
    # Preprocess (Trained on 224x224 for MobileNetV2)
    img = img.resize((224, 224))
    img_array = np.array(img) / 255.0
    img_array = np.expand_dims(img_array, axis=0)
    
    # Predict
    predictions = model.predict(img_array)
    idx = np.argmax(predictions[0])
    raw_class = RAW_CLASSES[idx]
    final_class = LABEL_MAP.get(raw_class, raw_class) # Get mapped name
    
    result = {
        "class": final_class,
        "confidence": float(predictions[0][idx]),
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
    
    # SAVE TO MONGODB
    try:
        history_collection.insert_one(result.copy())
    except Exception as e:
        print(f"MongoDB Save Error: {e}")
    
    return jsonify(result)

@app.route('/history', methods=['GET'])
def get_history():
    try:
        # Get last 20 records
        records = list(history_collection.find().sort('_id', -1).limit(20))
        for r in records:
            r['_id'] = str(r['_id']) # Convert ObjectId to string
        return jsonify(records)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)
