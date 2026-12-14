import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const isPlaceholder = (value: string | undefined, placeholders: string[]): boolean => {
  if (!value || !value.trim()) return true;
  return placeholders.includes(value.trim());
};

const rawMongoUri = process.env.MONGODB_URI?.trim() || '';
const mongoConfigured =
  Boolean(rawMongoUri) &&
  rawMongoUri !== 'your_mongodb_connection_string' &&
  (rawMongoUri.startsWith('mongodb://') || rawMongoUri.startsWith('mongodb+srv://'));

const accessSecret = isPlaceholder(process.env.JWT_ACCESS_SECRET, [
  'generate_a_secure_secret',
  'your_jwt_access_secret',
])
  ? crypto.randomBytes(32).toString('hex')
  : process.env.JWT_ACCESS_SECRET!.trim();

const refreshSecret = isPlaceholder(process.env.JWT_REFRESH_SECRET, [
  'generate_another_secure_secret',
  'your_jwt_refresh_secret',
])
  ? crypto.randomBytes(32).toString('hex')
  : process.env.JWT_REFRESH_SECRET!.trim();

export const env = {
  port: Number(process.env.BACKEND_PORT || process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  mongodbUri: mongoConfigured ? rawMongoUri : '',
  isMongoConfigured: mongoConfigured,
  jwtAccessSecret: accessSecret,
  jwtRefreshSecret: refreshSecret,
  jwtAccessExpiresIn: '15m',
  jwtRefreshExpiresIn: '7d',
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:3000').trim(),
};
