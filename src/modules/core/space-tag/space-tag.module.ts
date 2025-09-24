import { Module } from '@nestjs/common';
import { GetSpaceListController } from '../space/queries/get-space-list/get-space-list.controller';
import { GetSpaceListUseCase } from '../space/queries/get-space-list/get-space-list.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { LogModule } from '../log/log.module';

@Module({
  imports: [RepositoryModule, LogModule],
  controllers: [GetSpaceListController],
  providers: [GetSpaceListUseCase],
  exports: [GetSpaceListUseCase],
})
export class SpaceTagModule {}
