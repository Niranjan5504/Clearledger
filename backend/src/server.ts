import app from './app';
import { connectDatabase } from './config/database';
import { env } from './config/env';

const startServer = async () => {
  await connectDatabase();

  app.listen(env.port, '0.0.0.0', () => {
    console.log(`[API] Server listening on http://localhost:${env.port}/api/v1 (${env.nodeEnv})`);
  });
};

startServer().catch((err) => {
  console.error('[API] Fatal startup error:', err);
  process.exit(1);
});
