const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");
const axios = require("axios");
const FormData = require("form-data");

const HinhAnh = require("../models/HinhAnh");
const {
    buildVectorRecord,
    getLocalProducts,
    getProductImagePath,
    getVectorCachePath,
    isLocalMode,
    loadVectorCache,
    saveVectorCache,
} = require("../lib/localData");

const PYTHON_URL = "http://localhost:5000";

async function extractVectorFromImage(imagePath) {
    const formData = new FormData();
    formData.append("image", fs.createReadStream(imagePath));

    const response = await axios.post(`${PYTHON_URL}/api/extract-vector`, formData, {
        headers: formData.getHeaders(),
        timeout: 60000,
    });

    return response.data.feature_vector || [];
}

async function ensureLocalVectors() {
    const products = getLocalProducts();
    const cache = loadVectorCache();
    const cachedRecords = Object.values(cache).filter((record) => (
        record && Array.isArray(record.feature_vector) && record.feature_vector.length > 0
    ));

    if (cachedRecords.length > 0) {
        return cachedRecords;
    }

    let changed = false;

    for (const product of products) {
        const key = String(product._id);
        const cached = cache[key];
        if (cached && Array.isArray(cached.feature_vector) && cached.feature_vector.length > 0) {
            continue;
        }

        const imagePath = getProductImagePath(product);
        if (!fs.existsSync(imagePath)) {
            continue;
        }

        const featureVector = await extractVectorFromImage(imagePath);
        if (!featureVector || featureVector.length === 0) {
            continue;
        }

        cache[key] = buildVectorRecord(product, featureVector);
        changed = true;
    }

    if (changed) {
        saveVectorCache(cache);
    }

    return Object.values(cache);
}

router.post("/", async (req, res) => {
    if (isLocalMode()) {
        return res.status(501).json({ message: "Local data mode is read-only" });
    }

    try {
        const { ma_san_pham, duong_dan_anh, feature_vector } = req.body;

        await HinhAnh.deleteMany({ ma_san_pham });

        const hinhAnh = new HinhAnh({
            ma_san_pham,
            duong_dan_anh,
            feature_vector,
        });

        const saved = await hinhAnh.save();
        res.status(201).json(saved);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

router.get("/vectors", async (req, res) => {
    if (isLocalMode()) {
        try {
            const records = await ensureLocalVectors();
            return res.json(records);
        } catch (error) {
            return res.status(500).json({
                message: "Local vector cache error",
                error: error.message,
                cachePath: getVectorCachePath(),
            });
        }
    }

    try {
        const records = await HinhAnh.find({ feature_vector: { $exists: true, $ne: [] } })
            .populate("ma_san_pham", "name image price category");
        res.json(records);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

router.get("/product/:productId", async (req, res) => {
    if (isLocalMode()) {
        const cache = loadVectorCache();
        const match = cache[req.params.productId];
        if (!match) {
            return res.status(404).json({ message: "Không tìm thấy ảnh" });
        }

        return res.json(match);
    }

    try {
        const hinhAnh = await HinhAnh.findOne({ ma_san_pham: req.params.productId });
        if (!hinhAnh) {
            return res.status(404).json({ message: "Không tìm thấy ảnh" });
        }
        res.json(hinhAnh);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

module.exports = router;
