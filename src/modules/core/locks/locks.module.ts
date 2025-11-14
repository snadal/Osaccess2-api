import { Module } from '@nestjs/common';
import { FloorsModule } from 'src/modules/core/floors/floors.module';
import { LockSlotsModule } from 'src/modules/core/lock-slots/lock-slots.module';
import { DeleteLockController } from 'src/modules/core/locks/commands/delete-lock/delete-lock.controller';
import { DeleteLockUseCase } from 'src/modules/core/locks/commands/delete-lock/delete-lock.use-case';
import { PostLockController } from 'src/modules/core/locks/commands/post-lock/post-lock.controller';
import { PostLockUseCase } from 'src/modules/core/locks/commands/post-lock/post-lock.use-case';
import { PutLockController } from 'src/modules/core/locks/commands/put-lock/put-lock.controller';
import { PutLockUseCase } from 'src/modules/core/locks/commands/put-lock/put-lock.use-case';
import { GetLockController } from 'src/modules/core/locks/queries/get-lock/get-lock.controller';
import { GetLockUseCase } from 'src/modules/core/locks/queries/get-lock/get-lock.use-case';
import { GetLockListController } from 'src/modules/core/locks/queries/get-lock-list/get-lock-list.controller';
import { GetLockListUseCase } from 'src/modules/core/locks/queries/get-lock-list/get-lock-list.user-case';
import { GetLockParamsController } from 'src/modules/core/locks/queries/get-lock-params/get-lock-params.controller';
import { GetLockParamsUseCase } from 'src/modules/core/locks/queries/get-lock-params/get-lock-params.use-case';
import { ZonesModule } from 'src/modules/core/zones/zones.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [
    RepositoryModule,
    FloorsModule,
    ZonesModule,
    LockSlotsModule,
    ConsoleLoggerModule,
    OmnilockModule,
  ],
  controllers: [
    PostLockController,
    GetLockParamsController,
    GetLockController,
    GetLockListController,
    DeleteLockController,
    PutLockController,
  ],
  providers: [
    PostLockUseCase,
    GetLockParamsUseCase,
    GetLockUseCase,
    GetLockListUseCase,
    DeleteLockUseCase,
    PutLockUseCase,
  ],
  exports: [
    PostLockUseCase,
    GetLockParamsUseCase,
    GetLockUseCase,
    GetLockListUseCase,
    DeleteLockUseCase,
    PutLockUseCase,
  ],
})
export class LocksModule {}
