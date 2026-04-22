/**
 * Script chạy 1 lần để index feature_vector cho tất cả sản phẩm trong DB
 * 
 * Cách dùng:
 *   1. Đảm bảo Backend_image (port 5000) đang chạy
 *   2. Chạy: node data/index_images.js
 *   (KHÔNG cần Node.js server chạy — script kết nối MongoDB trực tiếp)
 */

const mongoose = require("mongoose");
const axios = require("axios");
const fs = require("fs");
const path = require("path");
const FormData = require("form-data");
const dotenv = require("dotenv");

dotenv.config();

const PYTHON_URL = "http://localhost:5000";

// Kết nối DB
const connectDB = async () => {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB kết nối: ${conn.connection.host}`);
};

const Product = require("../models/Product");
const HinhAnh = require("../models/HinhAnh");

const indexAllImages = async () => {
    await connectDB();

    const products = await Product.find({});
    console.log(`🔍 Tìm thấy ${products.length} sản phẩm. Bắt đầu index...\n`);

    let success = 0;
    let failed = 0;

    for (const product of products) {
        try {
            if (!product.image) {
                console.log(`⚠️  "${product.name}" — không có ảnh, bỏ qua.`);
                failed++;
                continue;
            }

            // Xây dựng đường dẫn file ảnh thực sự trên disk
            // product.image dạng: /uploads/products/abc.jpg
            const relPath = product.image.replace(/^\//, ""); // bỏ dấu / đầu
            const imagePath = path.join(__dirname, "../", relPath);

            if (!fs.existsSync(imagePath)) {
                console.log(`⚠️  "${product.name}" — không tìm thấy file: ${imagePath}`);
                failed++;
                continue;
            }

            // Gửi ảnh lên Python để trích xuất feature_vector
            const formData = new FormData();
            formData.append("image", fs.createReadStream(imagePath));

            const vectorRes = await axios.post(
                `${PYTHON_URL}/api/extract-vector`,
                formData,
                { headers: formData.getHeaders() }
            );

            const { feature_vector } = vectorRes.data;

            if (!feature_vector || feature_vector.length === 0) {
                console.log(`⚠️  "${product.name}" — Python không trả về vector`);
                failed++;
                continue;
            }

            // Lưu trực tiếp vào MongoDB (không qua HTTP)
            await HinhAnh.findOneAndUpdate(
                { ma_san_pham: product._id },          // tìm theo product
                {
                    ma_san_pham: product._id,
                    duong_dan_anh: product.image,
                    feature_vector,
                },
                { upsert: true, new: true }            // tạo mới nếu chưa có
            );

            console.log(`✅ Indexed: "${product.name}" (${feature_vector.length} dims)`);
            success++;

        } catch (err) {
            console.error(`❌ Lỗi khi index "${product.name}": ${err.message}`);
            failed++;
        }
    }

    console.log(`\n=== Xong! Thành công: ${success} | Thất bại: ${failed} ===`);
    await mongoose.disconnect();
    process.exit(0);
};

indexAllImages();
