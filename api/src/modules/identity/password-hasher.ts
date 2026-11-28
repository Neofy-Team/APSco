import { Injectable } from '@nestjs/common';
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

@Injectable()
export class PasswordHasher {
  hash(password: string): Promise<string> {
    return argon2.hash(password, ARGON2ID_OPTIONS);
  }

  async verify(storedHash: string, password: string): Promise<boolean> {
    if (!storedHash.startsWith('$argon2id$')) {
      await this.verifyDummy(password);
      return false;
    }
    try {
      return await argon2.verify(storedHash, password);
    } catch {
      return false;
    }
  }

  async verifyDummy(password: string): Promise<void> {
    try {
      await argon2.verify(DUMMY_ARGON2ID_HASH, password);
    } catch {
      // Ignore dummy verification errors.
    }
  }
}
