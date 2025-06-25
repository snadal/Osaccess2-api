import { Module } from '@nestjs/common';
import { GetSpaceListController } from '../space/queries/get-space-list/get-space-list.controller';
import { GetSpaceListUseCase } from '../space/queries/get-space-list/get-space-list.use-case';
import { RepositoryModule } from '../repository/repository.module';

@Module({
  imports: [RepositoryModule],
  controllers: [GetSpaceListController],
  providers: [GetSpaceListUseCase],
  exports: [GetSpaceListUseCase],
})
export class SpaceTagModule {}
