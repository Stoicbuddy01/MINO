import type { IJobConnector, ConnectorHealth } from './connector.interface';
import { remotiveConnector } from './remotive.connector';
import { arbeitnowConnector } from './arbeitnow.connector';
import { remoteokConnector } from './remoteok.connector';
import { hackernewsConnector } from './hackernews.connector';
import {
  greenhouseConnector,
  leverConnector,
  ashbyConnector,
  smartRecruitersConnector,
  workableConnector,
  recruiteeConnector,
  themuseConnector,
} from './ats-board.connectors';
import { logger } from '@shared/logger';

// ═══════════════════════════════════════════════════════════════
// Connector Registry — Auto-discovers and manages all connectors
// Business logic NEVER references individual connectors.
// Adding a new provider = register one connector here.
// ═══════════════════════════════════════════════════════════════

export class ConnectorRegistry {
  private connectors: Map<string, IJobConnector> = new Map();

  constructor() {
    this.register(remotiveConnector);
    this.register(arbeitnowConnector);
    this.register(remoteokConnector);
    this.register(hackernewsConnector);
    this.register(greenhouseConnector);
    this.register(leverConnector);
    this.register(ashbyConnector);
    this.register(smartRecruitersConnector);
    this.register(workableConnector);
    this.register(recruiteeConnector);
    this.register(themuseConnector);

    logger.info(`[ConnectorRegistry] Initialized with ${this.connectors.size} provider connectors`);
  }

  /** Register a new connector plugin */
  public register(connector: IJobConnector): void {
    this.connectors.set(connector.connectorId, connector);
  }

  /** Unregister a connector by ID */
  public unregister(connectorId: string): void {
    this.connectors.delete(connectorId);
  }

  /** Get all registered connectors */
  public getAll(): IJobConnector[] {
    return Array.from(this.connectors.values());
  }

  /** Get a specific connector by ID */
  public get(connectorId: string): IJobConnector | undefined {
    return this.connectors.get(connectorId);
  }

  /** Get health status of all connectors */
  public async healthCheckAll(): Promise<ConnectorHealth[]> {
    const results: ConnectorHealth[] = [];
    for (const connector of this.connectors.values()) {
      try {
        const health = await connector.healthCheck();
        results.push(health);
      } catch (err: any) {
        results.push({
          connectorId: connector.connectorId,
          connectorName: connector.connectorName,
          status: 'DOWN',
          lastErrorMessage: err.message,
          averageLatencyMs: 0,
          totalJobsDiscovered: 0,
        });
      }
    }
    return results;
  }

  /** Number of registered connectors */
  public get size(): number {
    return this.connectors.size;
  }
}

export const connectorRegistry = new ConnectorRegistry();
