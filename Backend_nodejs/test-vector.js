const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');
const path = require('path');

const imagePath = path.join(__dirname, 'uploads', '1776258025716-vn-11134207-7ras8-m3x212w4q7c8b4.jpg');
console.log("Testing image path:", imagePath);

if (!fs.existsSync(imagePath)) {
    console.error("File does not exist!");
    process.exit(1);
}

const formData = new FormData();
formData.append("image", fs.createReadStream(imagePath));

axios.post('http://localhost:5000/api/extract-vector', formData, {
    headers: formData.getHeaders(),
    timeout: 30000
}).then(res => {
    console.log("Vector extracted successfully, length:", res.data.feature_vector.length);
}).catch(err => {
    console.error("Error extracting vector:", err.message);
    if (err.response) console.error("Response data:", err.response.data);
});
