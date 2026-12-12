const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("Database connection failed:", error);
        process.exit(1); // don't start the server without a database
    }
};

module.exports = connectDB;
