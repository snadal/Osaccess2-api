import { forwardRef, Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';
import { UsersModule } from 'src/modules/core/users/users.module';

import { CreateRoleController } from './use-cases/create-role/create-role.controller';
import { createRoleUseCase } from './use-cases/create-role/create-role.use-case';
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
    createRoleUseCase,
    GetRoleUseCase,
    ListRolesUseCase,
    UpdateRoleUseCase,
    DeleteRoleUseCase,
  ],
  exports: [
    createRoleUseCase,
    GetRoleUseCase,
    ListRolesUseCase,
    UpdateRoleUseCase,
    DeleteRoleUseCase,
  ],
})
export class RolesModule {}
