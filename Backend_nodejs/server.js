const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const path = require("path");

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// kết nối router
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const userRoutes = require("./routes/userRoutes");
const hinhAnhRoutes = require("./routes/hinhAnhRoutes");
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/users", userRoutes);
app.use("/api/hinh-anh", hinhAnhRoutes);
app.get("/", (req, res) => {
    res.send("API đang chạy");
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`Server đang chạy ở port ${PORT}`);
});
