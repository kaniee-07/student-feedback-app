const mongoose = require('mongoose');
require('dotenv').config();

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/student-feedback";

async function connectDB() {
  try {
    await mongoose.connect(uri);
    console.log("Connected successfully to MongoDB via Mongoose");
  } catch (e) {
    console.error("MongoDB connection error:", e);
    process.exit(1);
  }
}

module.exports = { connectDB };
