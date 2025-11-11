import { Module } from '@nestjs/common';
import { ListSpacesController } from 'src/modules/core/spaces/use-cases/list-spaces/list-spaces.controller';
import { ListSpacesUseCase } from 'src/modules/core/spaces/use-cases/list-spaces/list-spaces.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [ListSpacesController],
  providers: [ListSpacesUseCase],
  exports: [ListSpacesUseCase],
})
export class SpaceTagModule {}
