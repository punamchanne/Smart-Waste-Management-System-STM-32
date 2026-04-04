import os
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.models import Model
from sklearn.metrics import confusion_matrix, classification_report

# --- Paths ---
dataset_path = r"c:\Users\punam\Downloads\smart waste management system\dataset\Final_Waste_Dataset"
model_save_path = r"c:\Users\punam\Downloads\smart waste management system\dataset\waste_model_best.h5"
plots_dir = r"c:\Users\punam\Downloads\smart waste management system\dataset\plots"
os.makedirs(plots_dir, exist_ok=True)

# --- Parameters ---
IMG_SIZE = (224, 224) # Standard for MobileNetV2
BATCH_SIZE = 32
EPOCHS = 25 # Increased per user request

# --- 1. Data Distribution Plot ---
categories = sorted(os.listdir(dataset_path)) # Ensure alphabetical order
counts = [len(os.listdir(os.path.join(dataset_path, cat))) for cat in categories]

# Solve Data Imbalance using Class Weights
total_images = sum(counts)
class_weights = {}
for i, count in enumerate(counts):
    # Weight = Total / (NumClasses * CountInClass)
    class_weights[i] = (total_images / (len(categories) * count))

print(f"Calculated Class Weights: {class_weights}")

plt.figure(figsize=(10, 6))
sns.barplot(x=categories, y=counts, palette="viridis")
plt.title("Dataset Distribution (Images per Category)")
plt.ylabel("Count")
plt.savefig(os.path.join(plots_dir, "plot_1_distribution.png"))
plt.close()

# --- 2. Data Generators with Augmentation ---
datagen = ImageDataGenerator(
    rescale=1./255,
    validation_split=0.2,
    rotation_range=30,
    width_shift_range=0.2,
    height_shift_range=0.2,
    shear_range=0.2,
    zoom_range=0.3,
    horizontal_flip=True,
    brightness_range=[0.8, 1.2],
    fill_mode='nearest'
)

train_gen = datagen.flow_from_directory(
    dataset_path,
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    class_mode='categorical',
    subset='training',
    shuffle=True
)

val_gen = datagen.flow_from_directory(
    dataset_path,
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    class_mode='categorical',
    subset='validation',
    shuffle=False
)

# --- 3. Build Model (MobileNetV2 Transfer Learning) ---
base_model = MobileNetV2(input_shape=IMG_SIZE + (3,), include_top=False, weights='imagenet')
base_model.trainable = False 

x = base_model.output
x = GlobalAveragePooling2D()(x)
x = Dense(256, activation='relu')(x)
x = Dropout(0.5)(x) # More dropout for regularization
x = Dense(128, activation='relu')(x)
output = Dense(len(categories), activation='softmax')(x)

model = Model(inputs=base_model.input, outputs=output)
model.compile(optimizer=tf.keras.optimizers.Adam(learning_rate=0.0001), loss='categorical_crossentropy', metrics=['accuracy'])

# --- 4. Training ---
print("🚀 Deep Training started (25 Epochs + Class Weights)...")
early_stopping = tf.keras.callbacks.EarlyStopping(monitor='val_loss', patience=5, restore_best_weights=True)

history = model.fit(
    train_gen, 
    validation_data=val_gen, 
    epochs=EPOCHS,
    class_weight=class_weights,
    callbacks=[early_stopping]
)

# --- 5. Save Model ---
model.save(model_save_path)
print(f"✅ Enhanced Model saved to {model_save_path}")

# --- 6. Generation of remaining 4 Plots ---

# Plot 2: Accuracy
plt.figure(figsize=(8, 5))
plt.plot(history.history['accuracy'], label='Train Accuracy')
plt.plot(history.history['val_accuracy'], label='Val Accuracy')
plt.title('Model Accuracy')
plt.legend()
plt.savefig(os.path.join(plots_dir, "plot_2_accuracy.png"))
plt.close()

# Plot 3: Loss
plt.figure(figsize=(8, 5))
plt.plot(history.history['loss'], label='Train Loss')
plt.plot(history.history['val_loss'], label='Val Loss')
plt.title('Model Loss')
plt.legend()
plt.savefig(os.path.join(plots_dir, "plot_3_loss.png"))
plt.close()

# Plot 4: Confusion Matrix
Y_pred = model.predict(val_gen)
y_pred = np.argmax(Y_pred, axis=1)
cm = confusion_matrix(val_gen.classes, y_pred)

plt.figure(figsize=(10, 8))
sns.heatmap(cm, annot=True, fmt='d', xticklabels=categories, yticklabels=categories, cmap='Blues')
plt.title('Confusion Matrix')
plt.ylabel('Actual')
plt.xlabel('Predicted')
plt.savefig(os.path.join(plots_dir, "plot_4_confusion_matrix.png"))
plt.close()

# Plot 5: Sample Predictions
plt.figure(figsize=(12, 10))
imgs, labels = next(val_gen)
preds = model.predict(imgs)

for i in range(9):
    plt.subplot(3, 3, i+1)
    plt.imshow(imgs[i])
    true_label = categories[np.argmax(labels[i])]
    pred_label = categories[np.argmax(preds[i])]
    plt.title(f"T: {true_label}\nP: {pred_label}", color='green' if true_label==pred_label else 'red')
    plt.axis('off')

plt.tight_layout()
plt.savefig(os.path.join(plots_dir, "plot_5_samples.png"))
plt.close()

print("📈 All 5 plots generated in the 'plots' folder.")
