import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export type DataDriver = 'local' | 'supabase';

export interface ServerConfig {
  port: number;
  nodeEnv: string;
  corsOrigin: string;
  dataDriver: DataDriver;
  localAdminEmail: string;
  localAdminPasswordHash: string;
  localJwtSecret: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseServiceRoleKey: string;
  supabaseStorageBucket: string;
  adminUserId: string;
}

export function loadConfig(): ServerConfig {
  const hasSupabaseCreds = Boolean(
    process.env.SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.SUPABASE_ANON_KEY
  );

  const requestedDriver = (process.env.DATA_DRIVER || '').toLowerCase();
  const dataDriver: DataDriver =
    requestedDriver === 'supabase'
      ? 'supabase'
      : requestedDriver === 'local'
        ? 'local'
        : hasSupabaseCreds
          ? 'supabase'
          : 'local';

  if (dataDriver === 'supabase' && !hasSupabaseCreds) {
    throw new Error(
      'DATA_DRIVER=supabase requires SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY.'
    );
  }

  return {
    port: Number(process.env.PORT) || 4000,
    nodeEnv: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    dataDriver,
    localAdminEmail: process.env.LOCAL_ADMIN_EMAIL || 'alfariza@portofolio.com',
    localAdminPasswordHash:
      process.env.LOCAL_ADMIN_PASSWORD_HASH ||
      'scrypt$008b44d56ce1957ec6ceec83293d1b83$e7bd6d50274295056534574c939be277f0c67c167bb7a6dce4b0e6127526a42c847e9749626dc0e621e136da8a5c00aa88b76c88e4ad987e3da2e8908a557c86',
    localJwtSecret: process.env.LOCAL_JWT_SECRET || 'alfariza-dev-secret-change-in-production',
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    supabaseStorageBucket: process.env.SUPABASE_STORAGE_BUCKET || 'portfolio-assets',
    adminUserId: process.env.ADMIN_USER_ID || '',
  };
}
