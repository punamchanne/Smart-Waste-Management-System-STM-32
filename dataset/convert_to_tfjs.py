import tensorflowjs as tfjs
import tensorflow as tf
import os

model_path = r"c:\Users\punam\Downloads\smart waste management system\dataset\waste_model_best.h5"
output_path = r"c:\Users\punam\Downloads\smart waste management system\model_web"

if not os.path.exists(output_path):
    os.makedirs(output_path)

print(f"Loading model from {model_path}...")
model = tf.keras.models.load_model(model_path)

print(f"Converting to TF.js format in {output_path}...")
tfjs.converters.save_keras_model(model, output_path)

print("Conversion complete!")
