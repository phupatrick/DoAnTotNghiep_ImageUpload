const mongoose = require("mongoose");

const hinhAnhSchema = mongoose.Schema(
    {
        ma_san_pham: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },
        duong_dan_anh: {
            type: String,
            required: true,
        },
        feature_vector: {
            type: [Number],
            default: [],
        },
    },
    {
        timestamps: true,
    }
);

const HinhAnh = mongoose.model("HinhAnh", hinhAnhSchema);
module.exports = HinhAnh;
