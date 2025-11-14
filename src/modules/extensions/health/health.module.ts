import { Module } from '@nestjs/common';

import { GetHealthController } from './use-cases/get-health/get-health.controller';
import { GetHealthUseCase } from './use-cases/get-health/get-health.use-case';

@Module({
  imports: [],
  controllers: [GetHealthController],
  providers: [GetHealthUseCase],
  exports: [GetHealthUseCase],
})
export class HealthModule {}
