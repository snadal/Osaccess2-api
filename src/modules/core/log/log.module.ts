import { Module, forwardRef } from '@nestjs/common';
import { PostHttpLogUseCase } from './commands/post-http-log/post-http-log.use-case';
import { ConsoleLoggerUseCase } from './console-logger/console-logger.use-case';
import { RepositoryModule } from '../repository/repository.module';

@Module({
  imports: [forwardRef(() => RepositoryModule)],
  controllers: [],
  providers: [PostHttpLogUseCase, ConsoleLoggerUseCase],
  exports: [PostHttpLogUseCase, ConsoleLoggerUseCase],
})
export class LogModule {}
