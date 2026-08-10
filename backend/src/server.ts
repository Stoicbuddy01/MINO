import 'dotenv/config';
import { validateEnv, env } from '@config/env';
// Resume Platform V4 Express Server Initializer - Clean Status
import { createApp } from './app';

import { connectDB } from '@database/connection';
import { logger } from '@shared/logger';
import { backgroundDiscoveryWorker } from './domains/jobs-v2/services/background-discovery.worker';

const startServer = async () => {
  try {
    // Validate environment variables
    validateEnv();
    logger.info('✅ Environment variables validated');

    // Connect to database
    await connectDB();

    // Create Express app
    const app = createApp();

    // Start listening
    app.listen(env.PORT, env.HOST, () => {
      logger.info(`🚀 Server running on http://${env.HOST}:${env.PORT}`);
      logger.info(`📊 API available at http://${env.HOST}:${env.PORT}/api`);

      // Start Background Discovery Scheduler for continuous job indexing
      try {
        backgroundDiscoveryWorker.start(15 * 60 * 1000); // 15 minute interval
        logger.info('⚡ Background Job Discovery & Indexing Platform initialized and running');
      } catch (err: any) {
        logger.warn(`Failed to start job discovery worker: ${err.message}`);
      }
    });
  } catch (error) {
    logger.error('💥 Failed to start server', error);
    process.exit(1);
  }
};

startServer();
