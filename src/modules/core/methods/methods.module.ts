import { forwardRef, Module } from '@nestjs/common';
import { FloorsModule } from 'src/modules/core/floors/floors.module';
import { KeysModule } from 'src/modules/core/keys/keys.module';
import { LockSlotsModule } from 'src/modules/core/lock-slots/lock-slots.module';
import { PermissionsModule } from 'src/modules/core/permissions/permissions.module';
import { SpacesModule } from 'src/modules/core/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { ZonesModule } from 'src/modules/core/zones/zones.module';
import { CardOSAccessModule } from 'src/modules/integrations/cardosaccess/cardosaccess.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateMethodController } from './use-cases/create-method/create-method.controller';
import { CreateMethodUseCase } from './use-cases/create-method/create-method.use-case';
import { DeleteMethodController } from './use-cases/delete-method/delete-method.controller';
import { DeleteMethodUseCase } from './use-cases/delete-method/delete-method.use-case';
import { GetMethodController } from './use-cases/get-method/get-method.controller';
import { GetMethodUseCase } from './use-cases/get-method/get-method.use-case';
import { ListMethodsController } from './use-cases/list-methods/list-methods.controller';
import { ListMethodsUseCase } from './use-cases/list-methods/list-methods.use-case';
import { UpdateMethodController } from './use-cases/update-method/update-method.controller';
import { UpdateMethodUseCase } from './use-cases/update-method/update-method.use-case';

@Module({
  imports: [
    RepositoryModule,
    UsersModule,
    FloorsModule,
    ZonesModule,
    SpacesModule,
    SubSpacesModule,
    LockSlotsModule,
    PermissionsModule,
    forwardRef(() => KeysModule),
    CardOSAccessModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    CreateMethodController,
    GetMethodController,
    ListMethodsController,
    UpdateMethodController,
    DeleteMethodController,
  ],
  providers: [
    CreateMethodUseCase,
    GetMethodUseCase,
    ListMethodsUseCase,
    UpdateMethodUseCase,
    DeleteMethodUseCase,
  ],
  exports: [
    CreateMethodUseCase,
    GetMethodUseCase,
    ListMethodsUseCase,
    UpdateMethodUseCase,
    DeleteMethodUseCase,
  ],
})
export class MethodsModule {}
