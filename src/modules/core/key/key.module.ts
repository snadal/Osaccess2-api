import { forwardRef, Module } from '@nestjs/common';
import { MethodModule } from '../method/method.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';
import { PostKeyController } from './commands/post-key/post-key.controller';
import { PostKeyUseCase } from './commands/post-key/post-key.use-case';
import { OmnilockModule } from 'src/modules/services/omnilock/omnilock.module';
import { AWSModule } from 'src/modules/services/aws/aws.module';
import { GetKeyController } from './queries/get-key/get-key.controller';
import { GetKeyUseCase } from './queries/get-key/get-key.use-case';
import { GetKeyListController } from './queries/get-key-list/get-key-list.controller';
import { GetKeyListUseCase } from './queries/get-key-list/get-key-list.user-case';
import { LogModule } from '../log/log.module';
import { RepositoryModule } from '../repository/repository.module';
import { DeleteKeyController } from './commands/delete-key/delete-key.controller';
import { DeleteKeyUseCase } from './commands/delete-key/delete-key.use-case';
import { PutKeyController } from './commands/put-key/put-key.controller';
import { PutKeyUseCase } from './commands/put-key/put-key.use-case';

@Module({
  imports: [
    RepositoryModule,
    forwardRef(() => MethodModule),
    LockSlotModule,
    OmnilockModule,
    AWSModule,
    LogModule,
  ],
  controllers: [
    PostKeyController,
    GetKeyController,
    GetKeyListController,
    DeleteKeyController,
    PutKeyController,
  ],
  providers: [
    PostKeyUseCase,
    GetKeyUseCase,
    GetKeyListUseCase,
    DeleteKeyUseCase,
    PutKeyUseCase,
  ],
  exports: [
    PostKeyUseCase,
    GetKeyUseCase,
    GetKeyListUseCase,
    DeleteKeyUseCase,
    PutKeyUseCase,
  ],
})
export class KeyModule {}
