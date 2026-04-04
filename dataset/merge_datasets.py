import os
import shutil

# --- Paths ---
dataset_root = r"c:\Users\punam\Downloads\smart waste management system\dataset"
final_dataset = os.path.join(dataset_root, "Final_Waste_Dataset")

# Categories to Map
# Organic: fruit, vegetable, organic, food, bio
# Plastic: plastic, pet
# Metal: metal, can, aluminum
# Trash: cardboard, paper, glass, trash, residual, landfill
# E_Waste: battery, mobile, pcb, electronics, keyboard, mouse, television, microwave, player, printer, washing machine

mapping = {
    "Organic": ["organic", "fruit", "vegetable", "food", "bio"],
    "Plastic": ["plastic", "pet"],
    "Metal": ["metal", "can", "aluminum"],
    "Trash": ["cardboard", "paper", "glass", "trash", "residual", "landfill"],
    "E_Waste": ["battery", "mobile", "pcb", "electronics", "keyboard", "mouse", "television", "microwave", "player", "printer", "washing machine", "washing-machine"]
}

# Create Final Folders
for cat in mapping.keys():
    os.makedirs(os.path.join(final_dataset, cat), exist_ok=True)

# Scan Both Archives
archives = [
    os.path.join(dataset_root, "archive (11)"),
    os.path.join(dataset_root, "archive (17)"),
    os.path.join(dataset_root, "archive")
]

report = {cat: 0 for cat in mapping.keys()}

print("🔍 Scanning archives for waste folders...")

for arch in archives:
    if not os.path.exists(arch):
        print(f"⚠️ Archive not found: {arch}")
        continue
    
    for root, dirs, files in os.walk(arch):
        for d in dirs:
            found_cat = None
            for cat, keywords in mapping.items():
                if any(kw in d.lower() for kw in keywords):
                    found_cat = cat
                    break
            
            if found_cat:
                source_dir = os.path.join(root, d)
                target_dir = os.path.join(final_dataset, found_cat)
                
                # Copy all images from source to target
                # (Flat copy to target category folder)
                file_count = 0
                for f in os.listdir(source_dir):
                    if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
                        shutil.copy2(os.path.join(source_dir, f), target_dir)
                        file_count += 1
                
                report[found_cat] += file_count
                print(f"✅ Merged '{d}' into '{found_cat}' ({file_count} images)")

print("\n📊 Final Dataset Report:")
for cat, count in report.items():
    print(f"- {cat}: {count} images")

print(f"\n📂 Final Path: {final_dataset}")
