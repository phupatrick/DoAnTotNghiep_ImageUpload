const express = require("express");
const router = express.Router();
const HinhAnh = require("../models/HinhAnh");

// POST /api/hinh-anh — tạo bản ghi HinhAnh mới (dùng bởi index script)
router.post("/", async (req, res) => {
    try {
        const { ma_san_pham, duong_dan_anh, feature_vector } = req.body;

        // Xóa bản ghi cũ nếu đã tồn tại cho sản phẩm này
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

// GET /api/hinh-anh/vectors — trả về tất cả ảnh + vector (dùng bởi Python search)
router.get("/vectors", async (req, res) => {
    try {
        const records = await HinhAnh.find({ feature_vector: { $exists: true, $ne: [] } })
            .populate("ma_san_pham", "name image price category");
        res.json(records);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

// GET /api/hinh-anh/product/:productId — lấy ảnh của 1 sản phẩm
router.get("/product/:productId", async (req, res) => {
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
