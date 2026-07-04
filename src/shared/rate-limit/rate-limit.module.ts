import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import {
  RATE_LIMIT_ENABLED,
  RATE_LIMIT_MAX_PER_USER,
  RATE_LIMIT_TTL_MS,
} from 'src/config';

import { UserThrottlerGuard } from './user-throttler.guard';

@Global()
@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'global-per-user',
          ttl: RATE_LIMIT_TTL_MS,
          limit: RATE_LIMIT_MAX_PER_USER,
        },
      ],
      skipIf: () => RATE_LIMIT_ENABLED !== 'true',
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: UserThrottlerGuard,
    },
  ],
})
export class RateLimitModule {}
