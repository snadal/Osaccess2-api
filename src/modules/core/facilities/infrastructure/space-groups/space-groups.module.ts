import { Module } from '@nestjs/common';
import { AddSpacesToSpaceGroupController } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/add-spaces-to-space-group/add-spaces-to-space-group.controller';
import { AddSpacesToSpaceGroupUseCase } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/add-spaces-to-space-group/add-spaces-to-space-group.use-case';
import { CreateSpaceGroupController } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/create-space-group/create-space-group.controller';
import { CreateSpaceGroupUseCase } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/create-space-group/create-space-group.use-case';
import { DeleteSpaceGroupController } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/delete-space-group/delete-space-group.controller';
import { DeleteSpaceGroupUseCase } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/delete-space-group/delete-space-group.use-case';
import { GetSpaceGroupController } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/get-space-group/get-space-group.controller';
import { GetSpaceGroupUseCase } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/get-space-group/get-space-group.use-case';
import { ListSpaceGroupsController } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/list-space-groups/list-space-groups.controller';
import { ListSpaceGroupsUseCase } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/list-space-groups/list-space-groups.use-case';
import { RemoveSpacesFromSpaceGroupController } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/remove-spaces-from-space-group/remove-spaces-from-space-group.controller';
import { RemoveSpacesFromSpaceGroupUseCase } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/remove-spaces-from-space-group/remove-spaces-from-space-group.use-case';
import { UpdateSpaceGroupController } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/update-space-group/update-space-group.controller';
import { UpdateSpaceGroupUseCase } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/update-space-group/update-space-group.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [
    CreateSpaceGroupController,
    GetSpaceGroupController,
    ListSpaceGroupsController,
    UpdateSpaceGroupController,
    DeleteSpaceGroupController,
    AddSpacesToSpaceGroupController,
    RemoveSpacesFromSpaceGroupController,
  ],
  providers: [
    CreateSpaceGroupUseCase,
    GetSpaceGroupUseCase,
    ListSpaceGroupsUseCase,
    UpdateSpaceGroupUseCase,
    DeleteSpaceGroupUseCase,
    AddSpacesToSpaceGroupUseCase,
    RemoveSpacesFromSpaceGroupUseCase,
  ],
  exports: [
    CreateSpaceGroupUseCase,
    GetSpaceGroupUseCase,
    ListSpaceGroupsUseCase,
    UpdateSpaceGroupUseCase,
    DeleteSpaceGroupUseCase,
    AddSpacesToSpaceGroupUseCase,
    RemoveSpacesFromSpaceGroupUseCase,
  ],
})
export class SpaceGroupsModule {}
