import mongoose from 'mongoose';
import { AIUsage } from '../models/AIUsage';
import { logger } from '@shared/logger';

export class AIUsageService {
  /**
   * Atomically checks if the user's daily usage of a feature is within the limit,
   * and increments the count by 1.
   * If the limit is exceeded, it rolls back the increment and returns allowed: false.
   */
  public async checkAndIncrement(
    userId: string | mongoose.Types.ObjectId,
    feature: string,
    limit: number
  ): Promise<{ allowed: boolean; current: number }> {
    const date = new Date().toISOString().split('T')[0]; // UTC date YYYY-MM-DD
    const filter = { userId: new mongoose.Types.ObjectId(userId.toString()), feature, date };

    let doc: any;
    try {
      doc = await AIUsage.findOneAndUpdate(
        filter,
        { $inc: { count: 1 } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    } catch (err: any) {
      // Handle potential high concurrency race condition on the initial upsert (duplicate key error)
      if (err.code === 11000) {
        logger.warn(
          '[AI Usage] Duplicate key error on initial upsert. Retrying atomic increment...',
          { userId: userId.toString(), feature, date }
        );
        doc = await AIUsage.findOneAndUpdate(
          filter,
          { $inc: { count: 1 } },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
      } else {
        logger.error(
          '[AI Usage] Error in atomic update',
          { userId: userId.toString(), feature, date, error: err.message }
        );
        throw err;
      }
    }

    const currentCount = doc ? doc.count : 0;

    if (currentCount > limit) {
      logger.info(
        `[AI Usage] Rate limit exceeded for feature "${feature}". Current count: ${currentCount}. Rolling back...`,
        { userId: userId.toString(), feature, date, limit, current: currentCount }
      );
      // Rollback the increment atomically
      await AIUsage.updateOne(
        filter,
        { $inc: { count: -1 } }
      );
      return { allowed: false, current: currentCount - 1 };
    }

    logger.info(
      `[AI Usage] Incremented usage for feature "${feature}". Allowed: true. Current count: ${currentCount}`,
      { userId: userId.toString(), feature, date, limit, current: currentCount }
    );

    return { allowed: true, current: currentCount };
  }
}

export const aiUsageService = new AIUsageService();
export default aiUsageService;
