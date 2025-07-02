import { Module } from '@nestjs/common';
import { RepositoryModule } from '../repository/repository.module';
import { LogModule } from '../log/log.module';
import { ZoneModule } from '../zone/zone.module';
import { GetFloorUseCase } from './queries/get-floor/get-floor.use-case';
import { PostFloorController } from './commands/post-floor/post-floor.controller';
import { GetFloorController } from './queries/get-floor/get-floor.controller';
import { PostFloorUseCase } from './commands/post-floor/post-floor.use-case';
import { DeleteFloorController } from './commands/delete-floor/delete-floor.controller';
import { DeleteFloorUseCase } from './commands/delete-floor/delete-floor.use-case';

@Module({
  imports: [RepositoryModule, LogModule, ZoneModule],
  controllers: [PostFloorController, GetFloorController, DeleteFloorController],
  providers: [PostFloorUseCase, GetFloorUseCase, DeleteFloorUseCase],
  exports: [PostFloorUseCase, GetFloorUseCase, DeleteFloorUseCase],
})
export class FloorModule {}
