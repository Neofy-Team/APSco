import { Inject, Injectable, Optional, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';

// RFC 9106 §7.4 memory-constrained recommendation: Argon2id, 64 MiB, 3 iterations, 4 lanes.
export const ARGON2ID_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 4,
} as const;

// Precomputed valid Argon2id hash used to keep unknown/disabled login latency uniform.
const DUMMY_ARGON2ID_HASH =
  '$argon2id$v=19$m=65536,t=3,p=4$ZRFpaxkia/v8q3sgae47+w$btQPvToC4kUb80nBABHBp7+N48+wLLodz9fWP4t5MYY';

export type PasswordHasherOptions = {
  maxConcurrency?: number;
  maxQueue?: number;
};

@Injectable()
export class PasswordHasher {
  private readonly maxConcurrency: number;
  private readonly maxQueue: number;
  private activeCount = 0;
  private readonly waitQueue: Array<() => void> = [];

  constructor(@Optional() @Inject(ConfigService) configOrOptions?: ConfigService | PasswordHasherOptions) {
    if (configOrOptions && typeof (configOrOptions as ConfigService).get === 'function') {
      const config = configOrOptions as ConfigService;
      this.maxConcurrency = config.get<number>('ARGON2_MAX_CONCURRENCY') ?? 4;
      this.maxQueue = config.get<number>('ARGON2_MAX_QUEUE') ?? 32;
    } else {
      const options = (configOrOptions ?? {}) as PasswordHasherOptions;
      this.maxConcurrency = options.maxConcurrency ?? 4;
      this.maxQueue = options.maxQueue ?? 32;
    }
  }

  hash(password: string): Promise<string> {
    return this.runWithSlot(() => argon2.hash(password, ARGON2ID_OPTIONS));
  }

  async verify(storedHash: string, password: string): Promise<boolean> {
    if (!storedHash.startsWith('$argon2id$')) {
      await this.verifyDummy(password);
      return false;
    }
    return this.runWithSlot(async () => {
      try {
        return await argon2.verify(storedHash, password);
      } catch {
        return false;
      }
    });
  }

  async verifyDummy(password: string): Promise<void> {
    await this.runWithSlot(async () => {
      try {
        await argon2.verify(DUMMY_ARGON2ID_HASH, password);
      } catch {
        // Ignore dummy verification errors.
      }
    });
  }

  private async runWithSlot<T>(operation: () => Promise<T>): Promise<T> {
    await this.acquireSlot();
    try {
      return await operation();
    } finally {
      this.releaseSlot();
    }
  }

  private acquireSlot(): Promise<void> {
    if (this.activeCount < this.maxConcurrency) {
      this.activeCount += 1;
      return Promise.resolve();
    }
    if (this.waitQueue.length >= this.maxQueue) {
      throw new ServiceUnavailableException('Authentication service busy');
    }
    return new Promise(resolve => {
      this.waitQueue.push(resolve);
    });
  }

  private releaseSlot(): void {
    const next = this.waitQueue.shift();
    if (next) {
      // Transfer the active slot directly to the next queued caller to preserve FIFO bounds.
      next();
      return;
    }
    this.activeCount -= 1;
  }
}
