const fs = require("fs");
const path = require("path");

const rawProducts = require("../data/products");
const rawCategories = require("../data/categories");
const rawUsers = require("../data/users");

const vectorCachePath = path.join(__dirname, "..", "data", "local-vectors.json");

function isLocalMode() {
    return !process.env.MONGO_URI;
}

function withIds(items, prefix) {
    return items.map((item, index) => ({
        ...item,
        _id: item._id || `${prefix}-${String(index + 1).padStart(4, "0")}`,
    }));
}

function getLocalProducts() {
    return withIds(rawProducts, "local-product");
}

function getLocalCategories() {
    return withIds(rawCategories, "local-category");
}

function getLocalUsers() {
    return withIds(rawUsers, "local-user");
}

function getLocalUserByEmail(email) {
    return getLocalUsers().find((user) => String(user.email).toLowerCase() === String(email).toLowerCase());
}

function getProductImagePath(product) {
    const relPath = String(product.image || "").replace(/^\//, "");
    return path.join(__dirname, "..", relPath);
}

function getVectorCachePath() {
    return vectorCachePath;
}

function readJson(filePath, fallback) {
    try {
        return JSON.parse(fs.readFileSync(filePath, "utf-8"));
    } catch {
        return fallback;
    }
}

function writeJson(filePath, value) {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(value, null, 2), "utf-8");
}

function loadVectorCache() {
    const cache = readJson(vectorCachePath, {});
    return cache && typeof cache === "object" ? cache : {};
}

function saveVectorCache(cache) {
    writeJson(vectorCachePath, cache);
}

function buildVectorRecord(product, featureVector) {
    return {
        ma_san_pham: {
            _id: product._id,
            name: product.name,
            image: product.image,
            price: product.price,
            category: product.category,
            description: product.description,
            stock: product.stock,
        },
        duong_dan_anh: product.image,
        feature_vector: featureVector,
    };
}

module.exports = {
    buildVectorRecord,
    getLocalCategories,
    getLocalProducts,
    getLocalUserByEmail,
    getLocalUsers,
    getProductImagePath,
    getVectorCachePath,
    isLocalMode,
    loadVectorCache,
    saveVectorCache,
};
