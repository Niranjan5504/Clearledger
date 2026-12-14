import mongoose from 'mongoose';
import { env } from './env';

let connectionError: string | null = null;

export const connectDatabase = async (): Promise<boolean> => {
  if (!env.isMongoConfigured) {
    connectionError =
      'MONGODB_URI is not configured. Paste your MongoDB Atlas connection string into backend/.env.';
    console.warn(`[DB] ${connectionError}`);
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 8000,
    });
    connectionError = null;
    console.log('[DB] Connected to MongoDB Atlas');
    return true;
  } catch (err) {
    connectionError = err instanceof Error ? err.message : 'Failed to connect to MongoDB Atlas';
    console.error('[DB] Connection error:', connectionError);
    return false;
  }
};

export const isDatabaseReady = (): boolean => mongoose.connection.readyState === 1;

export const getDatabaseStatus = () => ({
  configured: env.isMongoConfigured,
  connected: isDatabaseReady(),
  error: isDatabaseReady() ? null : connectionError,
});
