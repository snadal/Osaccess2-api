import { forwardRef, Module } from '@nestjs/common';
import { GetSubSpaceController } from './queries/get-sub-space/get-sub-space.controller';
import { GetSubSpaceUseCase } from './queries/get-sub-space/get-sub-space.use-case';
import { PostSubSpaceController } from './commands/post-sub-space/post-sub-space.controller';
import { PostSubSpaceUseCase } from './commands/post-sub-space/post-sub-space.use-case';
import { SpaceModule } from '../space/space.module';
import { GetSubSpaceListController } from './queries/get-sub-space-list/get-sub-space-list.controller';
import { GetSubSpaceListUseCase } from './queries/get-sub-space-list/get-sub-space-list.use-case';
import { LogModule } from '../log/log.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';
import { RepositoryModule } from '../repository/repository.module';
import { DeleteSubSpaceController } from './commands/delete-sub-space/delete-sub-space.controller';
import { DeleteSubSpaceUseCase } from './commands/delete-sub-space/delete-sub-space.use-case';
import { PutSubSpaceUseCase } from './commands/put-sub-space/put-sub-space.use-case';
import { PutSubSpaceController } from './commands/put-sub-space/put-sub-space.controller';

@Module({
  imports: [
    RepositoryModule,
    forwardRef(() => SpaceModule),
    forwardRef(() => LockSlotModule),
    LogModule,
  ],
  controllers: [
    PostSubSpaceController,
    GetSubSpaceController,
    GetSubSpaceListController,
    DeleteSubSpaceController,
    PutSubSpaceController,
  ],
  providers: [
    PostSubSpaceUseCase,
    GetSubSpaceUseCase,
    GetSubSpaceListUseCase,
    DeleteSubSpaceUseCase,
    DeleteSubSpaceUseCase,
    PutSubSpaceUseCase,
  ],
  exports: [
    PostSubSpaceUseCase,
    GetSubSpaceUseCase,
    GetSubSpaceListUseCase,
    DeleteSubSpaceUseCase,
    PutSubSpaceUseCase,
  ],
})
export class SubSpaceModule {}
