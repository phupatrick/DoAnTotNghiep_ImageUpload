const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const HinhAnh = require("../models/HinhAnh");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const axios = require("axios");
const FormData = require("form-data");
const { getLocalProducts, isLocalMode } = require("../lib/localData");

const PYTHON_URL = "http://localhost:5000";

/**
 * Tự động trích xuất feature vector và lưu vào HinhAnh sau khi tạo/cập nhật sản phẩm.
 * Không throw — lỗi chỉ được log để không block response.
 */
async function indexFeatureVector(productId, imagePath, imageUrl) {
    try {
        if (!fs.existsSync(imagePath)) {
            console.warn(`⚠️ [index] Không tìm thấy file ảnh: ${imagePath}`);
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
            console.warn(`⚠️ [index] Python không trả về vector cho sản phẩm ${productId}`);
            return;
        }

        await HinhAnh.findOneAndUpdate(
            { ma_san_pham: productId },
            { ma_san_pham: productId, duong_dan_anh: imageUrl, feature_vector },
            { upsert: true, new: true }
        );
        console.log(`✅ [index] Feature vector đã lưu cho sản phẩm ${productId} (${feature_vector.length} dims)`);
    } catch (err) {
        console.warn(`⚠️ [index] Không index được feature vector: ${err.message}`);
    }
}

// upload sản phẩm
const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, "uploads/");
    },
    filename(req, file, cb) {
        cb(null, `${Date.now()}-${file.originalname}`);
    },
});

const upload = multer({ storage });


// lấy ra tất cả sản phẩm
//   GET /api/products
router.get("/", async (req, res) => {
    if (isLocalMode()) {
        const { category } = req.query;
        const products = getLocalProducts();
        const filtered = category ? products.filter((product) => product.category === category) : products;
        return res.json(filtered);
    }

    try {
        const { category } = req.query;
        const query = category ? { category } : {};
        const products = await Product.find(query);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

// tạo mới sản phẩm
//  POST /api/products
router.post("/", upload.single("image"), async (req, res) => {
    if (isLocalMode()) {
        return res.status(501).json({ message: "Local data mode is read-only" });
    }

    try {
        const { name, description, category, price, stock } = req.body;
        const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;

        const product = new Product({
            name,
            image,
            description,
            category,
            price,
            stock,
        });
        const createdProduct = await product.save();

        if (req.file) {
            const absolutePath = path.join(__dirname, "..", req.file.path);
            // Không await để request được trả về nhanh chóng
            indexFeatureVector(createdProduct._id, absolutePath, createdProduct.image);
        }

        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

// cập nhật sản phảm 
// PUT /api/products/:id

router.put("/:id", upload.single("image"), async (req, res) => {
    if (isLocalMode()) {
        return res.status(501).json({ message: "Local data mode is read-only" });
    }

    try {
        const { name, description, category, price, stock } = req.body;
        const product = await Product.findById(req.params.id);

        if (product) {
            const image = req.file ? `/uploads/${req.file.filename}` : (req.body.image || product.image);

            product.name = name || product.name;
            product.image = image;
            product.description = description || product.description;
            product.category = category || product.category;
            product.price = price || product.price;
            product.stock = stock || product.stock;
            const updatedProduct = await product.save();
            
            if (req.file) {
                const absolutePath = path.join(__dirname, "..", req.file.path);
                // Không await để request được trả về nhanh chóng
                indexFeatureVector(updatedProduct._id, absolutePath, updatedProduct.image);
            }

            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: "Không tìm thấy sản phẩm" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server bị lỗi", error: error.message });
    }
});

// xóa sản phẩm
//   DELETE /api/products/:id
router.delete("/:id", async (req, res) => {
    if (isLocalMode()) {
        return res.status(501).json({ message: "Local data mode is read-only" });
    }

    try {
        const product = await Product.findById(req.params.id);
        
        if (product) {
            await product.deleteOne();
            res.json({ message: "Sản phẩm bị xóa" });
        } else {
            res.status(404).json({ message: "Không tìm thấy sản phẩm" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server bị lỗi", error: error.message });
    }
});

module.exports = router;
