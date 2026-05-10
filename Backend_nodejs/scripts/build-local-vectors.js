const fs = require("fs");
const axios = require("axios");
const FormData = require("form-data");

const {
    buildVectorRecord,
    getLocalProducts,
    getProductImagePath,
    getVectorCachePath,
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

async function main() {
    const products = getLocalProducts();
    const cache = {};
    let success = 0;
    let skipped = 0;

    for (const product of products) {
        const imagePath = getProductImagePath(product);
        if (!fs.existsSync(imagePath)) {
            skipped += 1;
            continue;
        }

        try {
            const featureVector = await extractVectorFromImage(imagePath);
            if (!featureVector || featureVector.length === 0) {
                skipped += 1;
                continue;
            }

            cache[String(product._id)] = buildVectorRecord(product, featureVector);
            success += 1;
            console.log(`Indexed ${product.name} (${featureVector.length} dims)`);
        } catch (error) {
            skipped += 1;
            console.warn(`Skip ${product.name}: ${error.message}`);
        }
    }

    saveVectorCache(cache);
    console.log(`Saved ${success} vectors to ${getVectorCachePath()}`);
    console.log(`Skipped ${skipped} products`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
