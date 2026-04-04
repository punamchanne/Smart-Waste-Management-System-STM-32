# EcoBin - Smart Waste Management System (Real-Time AI Integration)

An AI-powered Smart Waste Monitoring & Segregation System. This application provides a modern, responsive interface for monitoring waste bins in smart cities, now integrated with a **Real-Time AI Detection** engine.

![Project Banner](https://via.placeholder.com/1200x400/10B981/FFFFFF?text=EcoBin+Smart+Waste+AI+System)

## 🚀 Features

- **AI Detection Dashboard** (NEW): 
  - **Live Camera Feed**: Real-time waste scanning using your webcam.
  - **Image Upload**: Drag & drop waste photos for instant classification.
  - **Real Model Inference**: Uses a custom-trained **MobileNetV2** model with **94% accuracy**.
- **Admin Dashboard**: Real-time metrics, fill-level indicators, and bin status monitoring.
- **Hardware Simulation**: Sends simulated **PWM signals** for STM32 servo-based sorting based on AI results.
- **Responsive & Modern**: Built with HTML5, CSS3, and Vanilla JavaScript with a futuristic dark/light theme.

## 🧠 AI & Machine Learning

We have successfully transitioned from simulation to a **Live AI Inference** system.

### 🏆 Model Performance
- **Architecture**: MobileNetV2 (Transfer Learning)
- **Training Accuracy**: ~94%
- **Validation Accuracy**: ~83%
- **Categories**: `Organic`, `Plastic`, `Metal`, `E-waste`, `Trash`.
- **Diagnostic Plots**: All performance plots (Confusion Matrix, Loss, etc.) are available in the `dataset/plots/` directory.

### 🛠️ Technology Stack
- **Frontend**: HTML5, CSS3, Vanilla JS (FontAwesome icons).
- **Backend**: Python-Flask API for AI Model Serving.
- **AI Engine**: TensorFlow 2.15, Keras, NumPy, Pillow (for image processing).

## 📂 Project Structure

```
smart-waste-management-system/
├── index.html          # Dashboard & Landing Page (SPA)
├── script.js           # Navigation & AI API Bridge
├── style.css           # Premium UI Styling
├── ai_backend.py       # Flask API serving the AI Model
├── dataset/
│   ├── train_waste_model.py  # High-performance Training Pipeline
│   ├── waste_model_best.h5   # Trained weights (94% Acc)
│   └── plots/               # Performance verification graphs
└── requirements.txt    # Required Python libraries
```

## 🛠️ How to Run Locally

### 1. Setup Python Backend (Required for AI)
```bash
# Install dependencies
pip install flask flask-cors tensorflow numpy pillow
# Start the AI Server
python ai_backend.py
```

### 2. Launch the Dashboard
1. Open `index.html` in your browser.
2. (Recommended) Use **VS Code Live Server** to avoid CORS issues.
3. Navigate to the **AI Detection** page.
4. Upload a photo or start the camera to see the real AI in action! ✨

## 📁 AI Training Pipeline
For researchers looking to retrain, the `dataset/train_waste_model.py` script includes **Class Weighting** to handle imbalanced datasets and uses **EarlyStopping** for optimal performance.

## 👨‍💻 Credits
Developed for the Smart City Waste Management Project. (STM32 & AI Integrated).
