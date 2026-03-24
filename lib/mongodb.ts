// lib/mongoose.ts (or mongoose.js for JavaScript)
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI as string;
if (!process.env.MONGODB_URI) {
  throw new Error('Please define MONGODB_URI in .env.local');
}

async function dbConnect() {
  if (mongoose.connection.readyState >= 1) {
    return
  }
  
  mongoose.connect(MONGODB_URI, {
    // bufferCommands: false, // Disable Mongoose buffering
  }).then(() => {
    console.log(' ✔ Connected to MongoDB');
  })
}

export default dbConnect;