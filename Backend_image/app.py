from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import cv2
import tensorflow as tf
from rembg import remove
from PIL import Image
import io
import os
import requests

app = Flask(__name__)
CORS(app)

NODE_API = "http://localhost:5001"

class LegacyDense(tf.keras.layers.Dense):
    @classmethod
    def from_config(cls, config):
        config = dict(config)
        config.pop("quantization_config", None)
        return cls(**config)

# Tải model
model_path = os.path.join(os.path.dirname(__file__), "fashion_model.h5")
if os.path.exists(model_path):
    try:
        model = tf.keras.models.load_model(
            model_path,
            custom_objects={"Dense": LegacyDense},
            compile=False,
        )
        print("Model loaded successfully.")
    except Exception as exc:
        model = None
        print(f"Model load failed: {exc}")
else:
    model = None
    print("fashion_model.h5 not found.")

# Tạo feature extractor: lấy output của layer Dense(128) — lớp áp cuối
# layer[-2] = Dense(128, relu), layer[-1] = Dense(10, softmax)
feature_extractor = None
if model is not None:
    try:
        # Keras 3+: dùng model.inputs (plural) thay cho model.input
        feature_extractor = tf.keras.Model(
            inputs=model.inputs,
            outputs=model.layers[-2].output  # Dense(128)
        )
    except Exception:
        # Fallback: build model bằng cách gọi predict dummy, sau đó tạo extractor
        model.predict(tf.zeros((1, 28, 28, 1)), verbose=0)
        feature_extractor = tf.keras.Model(
            inputs=model.inputs,
            outputs=model.layers[-2].output
        )
    print(f"Feature extractor ready. Dims: {model.layers[-2].output.shape[-1]}")

def preprocess_image(img_bytes):
    """Tiền xử lý ảnh: tách nền, crop, resize 28x28, invert, normalize."""
    # Tách nền
    removed_bg_bytes = remove(img_bytes)

    # Chuyển sang PIL
    pil_img = Image.open(io.BytesIO(removed_bg_bytes)).convert("RGBA")

    # Crop theo bounding box vật thể
    alpha_channel = pil_img.getchannel("A")
    bbox = alpha_channel.getbbox()
    if bbox:
        pil_img = pil_img.crop(bbox)

    # Padding hình vuông
    max_dim = max(pil_img.size)
    square_img = Image.new("RGBA", (max_dim, max_dim), (0, 0, 0, 0))
    offset = ((max_dim - pil_img.size[0]) // 2, (max_dim - pil_img.size[1]) // 2)
    square_img.paste(pil_img, offset)

    # Nền trắng
    background = Image.new("RGBA", square_img.size, (255, 255, 255, 255))
    combined = Image.alpha_composite(background, square_img)

    # Grayscale
    combined_rgb = combined.convert("RGB")
    img_np = np.array(combined_rgb)
    img_gray = cv2.cvtColor(img_np, cv2.COLOR_RGB2GRAY)

    # Resize 28x28
    img_resized = cv2.resize(img_gray, (28, 28), interpolation=cv2.INTER_AREA)

    # Invert (MNIST: nền đen viền trắng)
    img_inverted = cv2.bitwise_not(img_resized)

    # Normalize + reshape
    img_normalized = img_inverted / 255.0
    img_input = img_normalized.reshape(1, 28, 28, 1)
    return img_input

def cosine_similarity(vec_a, vec_b):
    """Tính cosine similarity giữa 2 vector."""
    a = np.array(vec_a)
    b = np.array(vec_b)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return float(np.dot(a, b) / (norm_a * norm_b))

@app.route("/")
def home():
    return jsonify({"message": "AI Image Search Backend is running", "status": "active"})

@app.route("/api/extract-vector", methods=["POST"])
def extract_vector():
    """Nhận ảnh, trả về feature_vector 128 chiều."""
    if feature_extractor is None:
        return jsonify({"error": "Model not loaded"}), 500
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files["image"]
    try:
        img_bytes = file.read()
        img_input = preprocess_image(img_bytes)
        vector = feature_extractor.predict(img_input)
        feature_vector = vector[0].tolist()  # chuyển numpy array -> list Python

        return jsonify({
            "feature_vector": feature_vector,
            "dimensions": len(feature_vector),
            "success": True
        })
    except Exception as e:
        print(f"Extract vector error: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route("/api/search", methods=["POST"])
def search():
    """Nhận ảnh, trả về top-5 sản phẩm tương tự nhất dựa trên cosine similarity."""
    if feature_extractor is None:
        return jsonify({"error": "Model not loaded"}), 500
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files["image"]
    try:
        # 1. Trích xuất vector từ ảnh upload
        img_bytes = file.read()
        img_input = preprocess_image(img_bytes)
        query_vector = feature_extractor.predict(img_input)[0].tolist()

        # 2. Lấy tất cả ảnh + vector từ Node.js
        response = requests.get(f"{NODE_API}/api/hinh-anh/vectors", timeout=10)
        if response.status_code != 200:
            return jsonify({"error": "Không thể lấy dữ liệu từ Node.js"}), 500

        all_records = response.json()

        if not all_records:
            return jsonify({
                "results": [],
                "message": "Chưa có ảnh nào được index. Hãy chạy node data/index_images.js",
                "success": False
            })

        # 3. Tính cosine similarity với từng ảnh trong DB
        scored = []
        for record in all_records:
            db_vector = record.get("feature_vector", [])
            if not db_vector:
                continue
            score = cosine_similarity(query_vector, db_vector)
            product = record.get("ma_san_pham", {})
            scored.append({
                "_id": str(product.get("_id", "")),
                "name": product.get("name", ""),
                "image": product.get("image", ""),
                "price": product.get("price", 0),
                "category": product.get("category", ""),
                "similarity": round(score * 100, 2)  # % làm tròn 2 chữ số
            })

        # 4. Sắp xếp giảm dần theo similarity, lấy top 5
        scored.sort(key=lambda x: x["similarity"], reverse=True)
        top5 = scored[:5]

        # 5. [ĐÁNH GIÁ HIỆU QUẢ] Tính Recall (Độ phủ/thu hồi)
        # Nếu không gửi lên true_category, ta giả định danh mục của Top 1 là mục tiêu truy vấn
        true_category = request.form.get("true_category")
        if not true_category and len(top5) > 0:
            true_category = top5[0].get("category")
            
        evaluation_metrics = None
        
        if true_category:
            K = len(top5)
            # True Positive (TP): Số lượng kết quả trong Top K có category == true_category
            tp = sum(1 for item in top5 if item.get("category") == true_category)
            
            # Tổng số sản phẩm cùng loại trong toàn bộ Database
            total_relevant_in_db = sum(1 for record in all_records if record.get("ma_san_pham", {}).get("category") == true_category)
            
            # Recall@K:
            recall = float(tp) / total_relevant_in_db if total_relevant_in_db > 0 else 0.0
            
            evaluation_metrics = {
                "true_category": true_category,
                "recall": round(recall, 4),
                "true_positive": tp,
                "total_relevant": total_relevant_in_db
            }

        print(f"Found {len(scored)} images, returning top {len(top5)}")
        
        response_data = {
            "results": top5,
            "success": True
        }
        
        if evaluation_metrics:
            response_data["evaluation"] = evaluation_metrics
            print(f"Metrics -> Recall: {evaluation_metrics['recall']}")

        return jsonify(response_data)

    except Exception as e:
        print(f"Search error: {str(e)}")
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(port=5000, debug=True)
