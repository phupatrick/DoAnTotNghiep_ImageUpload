const express = require("express");
const router = express.Router();
const Category = require("../models/Category");
const { getLocalCategories, isLocalMode } = require("../lib/localData");

// @desc    Fetch all categories
// @route   GET /api/categories
// @access  Public
router.get("/", async (req, res) => {
    if (isLocalMode()) {
        return res.json(getLocalCategories());
    }

    try {
        const categories = await Category.find({});
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

// tạo mới sản phẩm nha ae
//  POST /api/categories
router.post("/", async (req, res) => {
    if (isLocalMode()) {
        return res.status(501).json({ message: "Local data mode is read-only" });
    }

    try {
        const { name, description } = req.body;
        
        const categoryExists = await Category.findOne({ name });
        if (categoryExists) {
            return res.status(400).json({ message: "Loại sản phẩm này đã có" });
        }

        const category = new Category({
            name,
            description,
        });

        const createdCategory = await category.save();
        res.status(201).json(createdCategory);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

// sửa  sản phẩm
//   PUT /api/categories/:id
router.put("/:id", async (req, res) => {
    if (isLocalMode()) {
        return res.status(501).json({ message: "Local data mode is read-only" });
    }

    try {
        const { name, description } = req.body;
        const category = await Category.findById(req.params.id);

        if (category) {
            category.name = name || category.name;
            category.description = description || category.description;

            const updatedCategory = await category.save();
            res.json(updatedCategory);
        } else {
            res.status(404).json({ message: "Category not found" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

// xóa sản phẩm
//  DELETE /api/categories/:id
router.delete("/:id", async (req, res) => {
    if (isLocalMode()) {
        return res.status(501).json({ message: "Local data mode is read-only" });
    }

    try {
        const category = await Category.findById(req.params.id);
        
        if (category) {
            await category.deleteOne();
            res.json({ message: "Category removed" });
        } else {
            res.status(404).json({ message: "Category not found" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

module.exports = router;
