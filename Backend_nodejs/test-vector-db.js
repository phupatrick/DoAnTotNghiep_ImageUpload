require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');
const path = require('path');
const HinhAnh = require('./models/HinhAnh');

const PYTHON_URL = "http://localhost:5000";

async function indexFeatureVector(productId, imagePath, imageUrl) {
    try {
        if (!fs.existsSync(imagePath)) {
            console.warn(`[index] Không tìm thấy file ảnh: ${imagePath}`);
            return;
        }
        const formData = new FormData();
        formData.append("image", fs.createReadStream(imagePath));

        const vectorRes = await axios.post(
            `${PYTHON_URL}/api/extract-vector`,
            formData,
            { headers: formData.getHeaders(), timeout: 30000 }
        );

        const { feature_vector } = vectorRes.data;
        if (!feature_vector || feature_vector.length === 0) {
            console.warn(`[index] Python không trả về vector cho sản phẩm ${productId}`);
            return;
        }

        const res = await HinhAnh.findOneAndUpdate(
            { ma_san_pham: productId },
            { ma_san_pham: productId, duong_dan_anh: imageUrl, feature_vector },
            { upsert: true, new: true }
        );
        console.log(`✅ [index] Feature vector đã lưu cho sản phẩm ${productId} (${feature_vector.length} dims)`);
        console.log("DB response:", res);
    } catch (err) {
        console.warn(`[index] Không index được feature vector: ${err.message}`);
    }
}

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(async () => {
        console.log("Connected to MongoDB.");
        const imagePath = path.join(__dirname, 'uploads', '1776258025716-vn-11134207-7ras8-m3x212w4q7c8b4.jpg');
        // Let's use a fake 24 char hex ObjectId for testing
        const fakeId = new mongoose.Types.ObjectId();
        await indexFeatureVector(fakeId, imagePath, "/uploads/1776258025716-vn-11134207-7ras8-m3x212w4q7c8b4.jpg");
        process.exit(0);
    })
    .catch(err => {
        console.error("MongoDB connection error:", err);
        process.exit(1);
    });
