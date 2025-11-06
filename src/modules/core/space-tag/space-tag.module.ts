import { Module } from '@nestjs/common';
import { GetSpaceListController } from 'src/modules/core/space/queries/get-space-list/get-space-list.controller';
import { GetSpaceListUseCase } from 'src/modules/core/space/queries/get-space-list/get-space-list.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [GetSpaceListController],
  providers: [GetSpaceListUseCase],
  exports: [GetSpaceListUseCase],
})
export class SpaceTagModule {}
