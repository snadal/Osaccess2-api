import { forwardRef, Module } from '@nestjs/common';
import { BuildingsModule } from 'src/modules/core/buildings/buildings.module';
import { FloorsModule } from 'src/modules/core/floors/floors.module';
import { KeysModule } from 'src/modules/core/keys/keys.module';
import { LockSlotsModule } from 'src/modules/core/lock-slots/lock-slots.module';
import { MethodsModule } from 'src/modules/core/methods/methods.module';
import { DeletePermissionController } from 'src/modules/core/permissions/use-cases/delete-permission/delete-permission.controller';
import { DeletePermissionUseCase } from 'src/modules/core/permissions/use-cases/delete-permission/delete-permission.use-case';
import { UpdatePermissionController } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.controller';
import { UpdatePermissionUseCase } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.use-case';
import { ProfilesModule } from 'src/modules/core/profiles/profiles.module';
import { SpacesModule } from 'src/modules/core/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreatePermissionController } from './use-cases/create-permission/create-permission.controller';
import { CreatePermissionUseCase } from './use-cases/create-permission/create-permission.use-case';
import { GetPermissionController } from './use-cases/get-permission/get-permission.controller';
import { GetPermissionUseCase } from './use-cases/get-permission/get-permission.use-case';
import { ListPermissionController } from './use-cases/list-permission/list-permission.controller';
import { ListPermissionUseCase } from './use-cases/list-permission/list-permission.use-case';
import { ValidatePermissionController } from './use-cases/validate-permission/validate-permission.controller';
import { ValidatePermissionUseCase } from './use-cases/validate-permission/validate-permission.use-case';

@Module({
  imports: [
    RepositoryModule,
    ProfilesModule,
    forwardRef(() => UsersModule),
    BuildingsModule,
    FloorsModule,
    SpacesModule,
    SubSpacesModule,
    LockSlotsModule,
    forwardRef(() => MethodsModule),
    forwardRef(() => KeysModule),
    ConsoleLoggerModule,
  ],
  controllers: [
    CreatePermissionController,
    GetPermissionController,
    ListPermissionController,
    DeletePermissionController,
    UpdatePermissionController,
    ValidatePermissionController,
  ],
  providers: [
    CreatePermissionUseCase,
    GetPermissionUseCase,
    ListPermissionUseCase,
    DeletePermissionUseCase,
    UpdatePermissionUseCase,
    ValidatePermissionUseCase,
  ],
  exports: [
    CreatePermissionUseCase,
    GetPermissionUseCase,
    ListPermissionUseCase,
    DeletePermissionUseCase,
    UpdatePermissionUseCase,
    ValidatePermissionUseCase,
  ],
})
export class PermissionsModule {}
