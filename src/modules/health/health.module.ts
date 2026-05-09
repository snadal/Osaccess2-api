import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';

import { HealthController } from './health.controller';
import { CheckHealthUseCase } from './use-cases/check-health/check-health.use-case';

@Module({
  imports: [TerminusModule],
  controllers: [HealthController],
  providers: [CheckHealthUseCase],
})
export class HealthModule {}
