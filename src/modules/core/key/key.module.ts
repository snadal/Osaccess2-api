import { Module } from '@nestjs/common';
import { DeleteKeyController } from 'src/modules/core/key/commands/delete-key/delete-key.controller';
import { DeleteKeyUseCase } from 'src/modules/core/key/commands/delete-key/delete-key.use-case';
import { PostKeyController } from 'src/modules/core/key/commands/post-key/post-key.controller';
import { PostKeyUseCase } from 'src/modules/core/key/commands/post-key/post-key.use-case';
import { PutKeyController } from 'src/modules/core/key/commands/put-key/put-key.controller';
import { PutKeyUseCase } from 'src/modules/core/key/commands/put-key/put-key.use-case';
import { GetKeyController } from 'src/modules/core/key/queries/get-key/get-key.controller';
import { GetKeyUseCase } from 'src/modules/core/key/queries/get-key/get-key.use-case';
import { GetKeyListController } from 'src/modules/core/key/queries/get-key-list/get-key-list.controller';
import { GetKeyListUseCase } from 'src/modules/core/key/queries/get-key-list/get-key-list.user-case';
import { LockSlotModule } from 'src/modules/core/lock-slot/lock-slot.module';
import { MethodsModule } from 'src/modules/core/methods/methods.module';
import { AWSModule } from 'src/modules/integrations/aws/aws.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [
    RepositoryModule,
    MethodsModule,
    LockSlotModule,
    OmnilockModule,
    AWSModule,
    ConsoleLoggerModule,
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
