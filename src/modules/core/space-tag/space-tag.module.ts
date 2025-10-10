import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { GetSpaceListController } from 'src/modules/core/space/queries/get-space-list/get-space-list.controller';
import { GetSpaceListUseCase } from 'src/modules/core/space/queries/get-space-list/get-space-list.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';

@Module({
  imports: [RepositoryModule, LogModule],
  controllers: [GetSpaceListController],
  providers: [GetSpaceListUseCase],
  exports: [GetSpaceListUseCase],
})
export class SpaceTagModule {}
