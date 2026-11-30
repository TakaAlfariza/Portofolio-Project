import { loadConfig } from './config/env.js';
import { createApp } from './app.js';
import { createRepository } from './repositories/index.js';

const config = loadConfig();
const repository = createRepository(config);
const app = createApp({ config, repository });

app.listen(config.port, () => {
  console.log(
    `[alfariza-server] Listening on http://localhost:${config.port} (driver=${repository.getDriverName()})`
  );
});
