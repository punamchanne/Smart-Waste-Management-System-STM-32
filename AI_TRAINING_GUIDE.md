# 📚 Smart Waste AI Training Guide

This guide details how to transition from the **EcoBin Dashboard simulation** to a real-world **STM32-based** waste detection system using **Edge Impulse**.

---

## 1. Data Collection (The Dataset)
To train an accurate model for waste segregation, collect photos of the following classes:
- **Organic:** Fruits, vegetables, food scraps.
- **Recyclable:** Plastic bottles (PET), cardboard.
- **Metal:** Aluminum cans, tin foils.
- **E-waste:** Old batteries, wires.

### Best Practices:
*   Collect at least **150 photos per class**.
*   Vary the lighting conditions (Daylight, Indoor, Shadow).
*   Use different backgrounds (White, Concrete, Wood).
*   Include "Empty" background photos to reduce false positives.

## 2. Choosing the AI Model (FOMO vs YOLO)
Since the **STM32** has constrained memory (RAM/Flash), we recommend:
*   **FOMO (Faster Objects, More Objects):** An optimized version of MobileNetV2 designed specifically for microcontrollers. It is 20-30x faster than standard YOLO on STM32.
*   **YOLO v5/v8 Nano:** Better for more complex detection but requires high-end STM32 boards (like STM32H7).

## 3. Training Workflow (Edge Impulse)
1.  **Create Project:** Go to [Edge Impulse](https://edgeimpulse.com/) and create a new project.
2.  **Upload Data:** Connect your smartphone or a camera to upload your waste dataset.
3.  **Labeling:** Use the bounding box tool to select items in your photos.
4.  **Impulse Design:**
    *   **Image Data**: Normalized Resize (96x96 pixels).
    *   **Neural Network**: Object Detection (FOMO).
5.  **Train:** Start training until accuracy is >85%.

## 4. Deployment to STM32
1.  Go to the **Deployment** tab in Edge Impulse.
2.  Select **"C++ Library"** or **"STM32 Cube.MX"**.
3.  Enable **"CMSIS-NN"** for ultra-fast hardware acceleration.
4.  Download the library and include it in your STM32 project.

---

## 🔧 Hardware Logic Bridge
In your C++ code, once the model outputs a classification (e.g., `Organic`), use the following mapping:
- **Organic** -> Move Servo to 0°
- **Recyclable** -> Move Servo to 90°
- **Metal** -> Move Servo to 180°

**Note:** The dashboard simulation in `script.js` uses these same categories to keep the project consistent!
