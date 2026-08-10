import mongoose from 'mongoose';
import { appConfig } from '@config/app';
import { logger } from '@shared/logger';

export const connectDB = async () => {
  try {
    await mongoose.connect(appConfig.database.uri, {
      dbName: appConfig.database.dbName,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });

    logger.info('✅ MongoDB connected successfully');

    mongoose.connection.on('disconnected', () => {
      logger.warn('⚠️ MongoDB disconnected');
    });

    mongoose.connection.on('error', (err) => {
      logger.error('❌ MongoDB connection error', err);
    });

    return mongoose.connection;
  } catch (error) {
    logger.error('❌ Failed to connect to MongoDB', error);
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    logger.info('✅ MongoDB disconnected');
  } catch (error) {
    logger.error('❌ Failed to disconnect from MongoDB', error);
    throw error;
  }
};
