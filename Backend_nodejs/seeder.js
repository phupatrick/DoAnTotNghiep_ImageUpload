const mongoose = require("mongoose");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const Product = require("./models/Product");
const Category = require("./models/Category");
const User = require("./models/User");
const products = require("./data/products");
const categories = require("./data/categories");
const users = require("./data/users");
const bcrypt = require("bcryptjs");

dotenv.config();
connectDB();

const importData = async () => {
  try {
    await Product.deleteMany();
    await Category.deleteMany();
    await User.deleteMany();

    await Category.insertMany(categories);
    await Product.insertMany(products);
    
    // Hash passwords for users
    const hashedUsers = await Promise.all(
      users.map(async (user) => {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
        return user;
      })
    );
    await User.insertMany(hashedUsers);

    console.log("Dữ liệu đã được import thành công!");
    process.exit();
  } catch (error) {
    console.error(`Lỗi khi import dữ liệu: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
    try {
      await Product.deleteMany();
      await Category.deleteMany();
      console.log("Đã xóa hết dữ liệu trong DB!");
      process.exit();
    } catch (error) {
      console.error(`Lỗi khi xóa dữ liệu: ${error.message}`);
      process.exit(1);
    }
  };

if (process.argv[2] === "-d") {
    destroyData();
} else {
    importData();
}
