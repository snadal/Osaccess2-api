import { Module } from '@nestjs/common';
import { PostLogUseCase } from './commands/post-log/post-log.use-case';
import { TenantModule } from '../tenant/tenant.module';
import { AppLoggerUseCase } from './app-logger/app-logger.use-case';

@Module({
  imports: [TenantModule],
  controllers: [],
  providers: [PostLogUseCase, AppLoggerUseCase],
  exports: [PostLogUseCase, AppLoggerUseCase],
})
export class LogModule {}
