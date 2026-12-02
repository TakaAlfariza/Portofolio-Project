import { createApp } from '../server/src/app.js';
import { loadConfig } from '../server/src/config/env.js';
import { createRepository } from '../server/src/repositories/index.js';

const config = loadConfig();
const repository = createRepository(config);
const app = createApp({ config, repository });

export default app;
