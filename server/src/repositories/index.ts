import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ServerConfig } from '../config/env.js';
import { LocalRepository } from './localRepository.js';
import { SupabaseRepository } from './supabaseRepository.js';
import type { PortfolioRepository } from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../..');

export function createRepository(config: ServerConfig): PortfolioRepository {
  if (config.dataDriver === 'supabase') {
    return new SupabaseRepository(config);
  }
  return LocalRepository.fromConfig(config, serverRoot);
}
