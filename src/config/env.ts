import dotenv from 'dotenv';

// Ensure values in .env override any pre-set environment variables in the shell
dotenv.config({ override: true });

export interface AppConfig {
  KAGGLE_EMAIL: string;
  KAGGLE_PASSWORD: string;
  HUBSPOT_API_KEY: string;
  DB_HOST: string;
  DB_USER: string;
  DB_PASS: string;
  DB_NAME: string;
  NODE_ENV: string;
}

export const config: AppConfig = {
  KAGGLE_EMAIL: process.env.KAGGLE_EMAIL || '',
  KAGGLE_PASSWORD: process.env.KAGGLE_PASSWORD || '',
  HUBSPOT_API_KEY: process.env.HUBSPOT_API_KEY || '',
  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_USER: process.env.DB_USER || '',
  DB_PASS: process.env.DB_PASS || '',
  DB_NAME: process.env.DB_NAME || '',
  NODE_ENV: process.env.NODE_ENV || 'development',
};

export default config;
