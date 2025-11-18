import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateAccessGroupController } from './use-cases/create-access-group/create-access-group.controller';
import { CreateAccessGroupUseCase } from './use-cases/create-access-group/create-access-group.use-case';
import { DeleteAccessGroupController } from './use-cases/delete-access-group/delete-access-group.controller';
import { DeleteAccessGroupUseCase } from './use-cases/delete-access-group/delete-access-group.use-case';
import { GetAccessGroupController } from './use-cases/get-access-group/get-access-group.controller';
import { GetAccessGroupUseCase } from './use-cases/get-access-group/get-access-group.use-case';
import { ListAccessGroupsController } from './use-cases/list-access-groups/list-access-groups.controller';
import { ListAccessGroupsUseCase } from './use-cases/list-access-groups/list-access-groups.use-case';
import { UpdateAccessGroupController } from './use-cases/update-access-group/update-access-group.controller';
import { UpdateAccessGroupUseCase } from './use-cases/update-access-group/update-access-group.use-case';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [
    CreateAccessGroupController,
    GetAccessGroupController,
    ListAccessGroupsController,
    UpdateAccessGroupController,
    DeleteAccessGroupController,
  ],
  providers: [
    CreateAccessGroupUseCase,
    GetAccessGroupUseCase,
    ListAccessGroupsUseCase,
    UpdateAccessGroupUseCase,
    DeleteAccessGroupUseCase,
  ],
  exports: [
    CreateAccessGroupUseCase,
    GetAccessGroupUseCase,
    ListAccessGroupsUseCase,
    UpdateAccessGroupUseCase,
    DeleteAccessGroupUseCase,
  ],
})
export class AccessGroupsModule {}

