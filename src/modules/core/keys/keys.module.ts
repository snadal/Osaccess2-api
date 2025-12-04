import { forwardRef, Module } from '@nestjs/common';
import { LockSlotsModule } from 'src/modules/core/lock-slots/lock-slots.module';
import { MethodsModule } from 'src/modules/core/methods/methods.module';
import { AWSModule } from 'src/modules/integrations/aws/aws.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateKeyController } from './use-cases/create-key/create-key.controller';
import { CreateKeyUseCase } from './use-cases/create-key/create-key.use-case';
import { DeleteKeyController } from './use-cases/delete-key/delete-key.controller';
import { DeleteKeyUseCase } from './use-cases/delete-key/delete-key.use-case';
import { GetKeyController } from './use-cases/get-key/get-key.controller';
import { GetKeyUseCase } from './use-cases/get-key/get-key.use-case';
import { ListKeysController } from './use-cases/list-keys/list-keys.controller';
import { ListKeysUseCase } from './use-cases/list-keys/list-keys.use-case';
import { UpdateKeyController } from './use-cases/update-key/update-key.controller';
import { UpdateKeyUseCase } from './use-cases/update-key/update-key.use-case';

@Module({
  imports: [
    RepositoryModule,
    forwardRef(() => MethodsModule),
    LockSlotsModule,
    OmnilockModule,
    AWSModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    CreateKeyController,
    GetKeyController,
    ListKeysController,
    UpdateKeyController,
    DeleteKeyController,
  ],
  providers: [
    CreateKeyUseCase,
    GetKeyUseCase,
    ListKeysUseCase,
    UpdateKeyUseCase,
    DeleteKeyUseCase,
  ],
  exports: [
    CreateKeyUseCase,
    GetKeyUseCase,
    ListKeysUseCase,
    UpdateKeyUseCase,
    DeleteKeyUseCase,
  ],
})
export class KeysModule {}
