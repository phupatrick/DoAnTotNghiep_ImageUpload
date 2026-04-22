const fs = require('fs');
const path = require('path');

const uploadsDir = path.join(__dirname, '../uploads/products');
const outputFile = path.join(__dirname, 'products.js');

const files = fs.readdirSync(uploadsDir);

const getCategoryFromName = (filename) => {
    const name = filename.toLowerCase();
    if (name.startsWith('ankle')) return 'Ankle boot';
    if (name.startsWith('bag')) return 'Bag';
    if (name.startsWith('coat')) return 'Coat';
    if (name.startsWith('dress')) return 'Dress';
    if (name.startsWith('pullover')) return 'Pullover';
    if (name.startsWith('sandal')) return 'Sandal';
    if (name.startsWith('shirt')) return 'Shirt';
    if (name.startsWith('sneaker')) return 'Sneaker';
    if (name.startsWith('t')) return 'T-shirt/top';
    if (name.startsWith('trouser')) return 'Trouser';
    return 'Unknown';
};

const products = files.map((file, index) => {
    const category = getCategoryFromName(file);
    return {
        name: `Sản phẩm ${category} ${index + 1}`,
        image: `/uploads/products/${file}`,
        description: `Mô tả cho sản phẩm ${category}`,
        category: category,
        price: Math.floor(Math.random() * 500) + 100, // Random price 100 - 599
        stock: Math.floor(Math.random() * 50) + 10,   // Random stock 10 - 59
    };
});

const fileContent = `const products = ${JSON.stringify(products, null, 4)};\n\nmodule.exports = products;\n`;

fs.writeFileSync(outputFile, fileContent, 'utf-8');

console.log(`Generated ${products.length} products to data/products.js`);
