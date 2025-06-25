import { Module, forwardRef } from '@nestjs/common';
import { PostLogUseCase } from './commands/post-log/post-log.use-case';
import { AppLoggerUseCase } from './app-logger/app-logger.use-case';
import { RepositoryModule } from '../repository/repository.module';

@Module({
  imports: [forwardRef(() => RepositoryModule)],
  controllers: [],
  providers: [PostLogUseCase, AppLoggerUseCase],
  exports: [PostLogUseCase, AppLoggerUseCase],
})
export class LogModule {}
