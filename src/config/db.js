import mongoose from 'mongoose';
import logger from './logger.js';

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/chat-app';

  try {
    await mongoose.connect(uri);
    logger.info({ msg: 'MongoDB connected' });
  } catch (error) {
    logger.error({ msg: 'MongoDB connection failed', error: error.message });
    throw error;
  }
};
