import { Module } from '@nestjs/common';
import { ListSpaceTagsController } from 'src/modules/core/space-tags/use-cases/list-space-tags/list-space-tags.controller';
import { ListSpaceTagsUseCase } from 'src/modules/core/space-tags/use-cases/list-space-tags/list-space-tags.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [ListSpaceTagsController],
  providers: [ListSpaceTagsUseCase],
  exports: [ListSpaceTagsUseCase],
})
export class SpaceTagsModule {}
