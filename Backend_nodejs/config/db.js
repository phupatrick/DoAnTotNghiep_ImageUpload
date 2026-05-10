const mongoose = require("mongoose");

const connectDB = async () => {
    if (!process.env.MONGO_URI) {
        console.warn("MONGO_URI missing. Running in local data mode.");
        return null;
    }

    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            // Options are deprecated in latest mongoose but added for safety
            // depending on mongoose version installed
        });

        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return conn;
    } catch (error) {
        console.warn(`MongoDB connection failed. Falling back to local data mode: ${error.message}`);
        return null;
    }
};

module.exports = connectDB;
