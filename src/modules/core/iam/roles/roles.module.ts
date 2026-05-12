import { forwardRef, Module } from '@nestjs/common';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateRoleController } from './use-cases/create-role/create-role.controller';
import { CreateRoleUseCase } from './use-cases/create-role/create-role.use-case';
import { CreateDefaultRolesUseCase } from './use-cases/default-role/default-role.use-case';
import { DeleteRoleController } from './use-cases/delete-role/delete-role.controller';
import { DeleteRoleUseCase } from './use-cases/delete-role/delete-role.use-case';
import { GetRoleController } from './use-cases/get-role/get-role.controller';
import { GetRoleUseCase } from './use-cases/get-role/get-role.use-case';
import { ListRolesController } from './use-cases/list-roles/list-roles.controller';
import { ListRolesUseCase } from './use-cases/list-roles/list-roles.use-case';
import { UpdateRoleController } from './use-cases/update-role/update-role.controller';
import { UpdateRoleUseCase } from './use-cases/update-role/update-role.use-case';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    forwardRef(() => UsersModule),
  ],
  controllers: [
    CreateRoleController,
    GetRoleController,
    ListRolesController,
    UpdateRoleController,
    DeleteRoleController,
  ],
  providers: [
    CreateDefaultRolesUseCase,
    CreateRoleUseCase,
    GetRoleUseCase,
    ListRolesUseCase,
    UpdateRoleUseCase,
    DeleteRoleUseCase,
  ],
  exports: [
    CreateDefaultRolesUseCase,
    CreateRoleUseCase,
    GetRoleUseCase,
    ListRolesUseCase,
    UpdateRoleUseCase,
    DeleteRoleUseCase,
  ],
})
export class RolesModule {}
