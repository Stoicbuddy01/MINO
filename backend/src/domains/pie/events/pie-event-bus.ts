import { EventEmitter } from 'node:events';
import { logger } from '@shared/logger';
import type { PieEvent, PieEventType } from '../types/pie-events.types';
import { PieDeadLetterModel } from '../models/pie-dead-letter.model';

export type PieEventListener = (event: PieEvent) => Promise<void> | void;

export class PieEventBus {
  private static instance: PieEventBus;
  private readonly emitter = new EventEmitter();
  private readonly maxRetries = 3;

  private constructor() {
    this.emitter.setMaxListeners(50);
  }

  public static getInstance(): PieEventBus {
    if (!PieEventBus.instance) {
      PieEventBus.instance = new PieEventBus();
    }
    return PieEventBus.instance;
  }

  /**
   * Subscribe to a specific PIE Event Type
   */
  public subscribe(eventType: PieEventType, listener: PieEventListener): () => void {
    const wrappedHandler = async (event: PieEvent) => {
      let attempts = 0;
      let success = false;
      let lastError: Error | null = null;

      while (attempts < this.maxRetries && !success) {
        try {
          attempts++;
          await listener(event);
          success = true;
        } catch (err: unknown) {
          lastError = err instanceof Error ? err : new Error(String(err));
          logger.warn(
            `[PieEventBus] Event handler for ${eventType} failed (attempt ${attempts}/${this.maxRetries}): ${lastError.message}`
          );
          if (attempts < this.maxRetries) {
            await new Promise((res) => setTimeout(res, attempts * 200));
          }
        }
      }

      if (!success && lastError) {
        logger.error(
          `[PieEventBus] Dead-lettering event ${eventType} for candidate ${event.candidateId}: ${lastError.message}`
        );
        try {
          await PieDeadLetterModel.create({
            eventType: event.type,
            candidateId: event.candidateId,
            sourceModule: event.sourceModule,
            event,
            errorReason: lastError.message,
            attempts,
          });
        } catch (dlqErr) {
          logger.error(`[PieEventBus] Failed to write to Dead-Letter Queue:`, dlqErr);
        }
      }
    };

    this.emitter.on(eventType, wrappedHandler);
    return () => this.emitter.off(eventType, wrappedHandler);
  }

  /**
   * Publish a typed event to all listeners
   */
  public publish(event: PieEvent): void {
    logger.info(
      `[PieEventBus] Publishing ${event.type} for Candidate ${event.candidateId} (from ${event.sourceModule})`
    );
    setImmediate(() => {
      this.emitter.emit(event.type, event);
    });
  }
}

export const pieEventBus = PieEventBus.getInstance();
