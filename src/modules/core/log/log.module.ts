import { Module } from '@nestjs/common';
import { PostHttpLogUseCase } from 'src/modules/core/log/commands/post-http-log/post-http-log.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';

@Module({
  imports: [RepositoryModule],
  controllers: [],
  providers: [PostHttpLogUseCase, ConsoleLoggerUseCase],
  exports: [PostHttpLogUseCase, ConsoleLoggerUseCase],
})
export class LogModule {}
