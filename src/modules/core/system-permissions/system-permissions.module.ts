import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { RightGuard } from './guards/right.guard';
import { SystemPermissionsService } from './services/system-permissions.service';
import { CreateSystemPermissionController } from './use-cases/create-system-permission/create-system-permission.controller';
import { CreateSystemPermissionUseCase } from './use-cases/create-system-permission/create-system-permission.use-case';
import { DeleteSystemPermissionController } from './use-cases/delete-system-permission/delete-system-permission.controller';
import { DeleteSystemPermissionUseCase } from './use-cases/delete-system-permission/delete-system-permission.use-case';
import { GetSystemPermissionController } from './use-cases/get-system-permission/get-system-permission.controller';
import { GetSystemPermissionUseCase } from './use-cases/get-system-permission/get-system-permission.use-case';
import { ListSystemPermissionsController } from './use-cases/list-system-permissions/list-system-permissions.controller';
import { ListSystemPermissionsUseCase } from './use-cases/list-system-permissions/list-system-permissions.use-case';
import { UpdateSystemPermissionController } from './use-cases/update-system-permission/update-system-permission.controller';
import { UpdateSystemPermissionUseCase } from './use-cases/update-system-permission/update-system-permission.use-case';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [
    CreateSystemPermissionController,
    GetSystemPermissionController,
    ListSystemPermissionsController,
    UpdateSystemPermissionController,
    DeleteSystemPermissionController,
  ],
  providers: [
    CreateSystemPermissionUseCase,
    GetSystemPermissionUseCase,
    ListSystemPermissionsUseCase,
    UpdateSystemPermissionUseCase,
    DeleteSystemPermissionUseCase,
    SystemPermissionsService,
    RightGuard,
  ],
  exports: [
    CreateSystemPermissionUseCase,
    GetSystemPermissionUseCase,
    ListSystemPermissionsUseCase,
    UpdateSystemPermissionUseCase,
    DeleteSystemPermissionUseCase,
    SystemPermissionsService,
    RightGuard,
  ],
})
export class SystemPermissionsModule {}

