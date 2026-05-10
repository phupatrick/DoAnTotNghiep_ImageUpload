const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getLocalUserByEmail, isLocalMode } = require("../lib/localData");

// @desc    Register a new user
// @route   POST /api/users
router.post("/register", async (req, res) => {
    if (isLocalMode()) {
        const { name, email, isAdmin } = req.body;
        const userExists = getLocalUserByEmail(email);

        if (userExists) {
            return res.status(400).json({ message: "Người dùng đã tồn tại" });
        }

        const tempId = `local-user-${Date.now()}`;
        return res.status(201).json({
            _id: tempId,
            name,
            email,
            isAdmin: !!isAdmin,
            token: jwt.sign({ id: tempId }, process.env.JWT_SECRET || "secret", {
                expiresIn: "30d",
            }),
        });
    }

    try {
        const { name, email, password, isAdmin } = req.body;

        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: "Người dùng đã tồn tại" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            isAdmin: isAdmin || false,
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                token: jwt.sign({ id: user._id }, process.env.JWT_SECRET || "secret", {
                    expiresIn: "30d",
                }),
            });
        } else {
            res.status(400).json({ message: "Dữ liệu người dùng không hợp lệ" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

// @desc    Auth user & get token
// @route   POST /api/users/login
router.post("/login", async (req, res) => {
    if (isLocalMode()) {
        const { email, password } = req.body;
        const user = getLocalUserByEmail(email);

        if (user && String(user.password) === String(password)) {
            return res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                token: jwt.sign({ id: user._id }, process.env.JWT_SECRET || "secret", {
                    expiresIn: "30d",
                }),
            });
        }

        return res.status(401).json({ message: "Email hoặc mật khẩu không đúng" });
    }

    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                token: jwt.sign({ id: user._id }, process.env.JWT_SECRET || "secret", {
                    expiresIn: "30d",
                }),
            });
        } else {
            res.status(401).json({ message: "Email hoặc mật khẩu không đúng" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

module.exports = router;
