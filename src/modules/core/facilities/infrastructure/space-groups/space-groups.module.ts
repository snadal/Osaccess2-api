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
import { RoomDefaultCommonAreasService } from 'src/modules/core/facilities/infrastructure/space-groups/services/room-default-common-areas.service';
import { GetCommonAreaLinkedRoomsUseCase } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/get-common-area-linked-rooms/get-common-area-linked-rooms.use-case';
import { GetRoomDefaultCommonAreasUseCase } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/get-room-default-common-areas/get-room-default-common-areas.use-case';
import { RoomDefaultCommonAreasController } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/room-default-common-areas/room-default-common-areas.controller';
import { SetCommonAreaLinkedRoomsUseCase } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/set-common-area-linked-rooms/set-common-area-linked-rooms.use-case';
import { SetRoomDefaultCommonAreasUseCase } from 'src/modules/core/facilities/infrastructure/space-groups/use-cases/set-room-default-common-areas/set-room-default-common-areas.use-case';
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
    RoomDefaultCommonAreasController,
  ],
  providers: [
    CreateSpaceGroupUseCase,
    GetSpaceGroupUseCase,
    ListSpaceGroupsUseCase,
    UpdateSpaceGroupUseCase,
    DeleteSpaceGroupUseCase,
    AddSpacesToSpaceGroupUseCase,
    RemoveSpacesFromSpaceGroupUseCase,
    RoomDefaultCommonAreasService,
    GetRoomDefaultCommonAreasUseCase,
    SetRoomDefaultCommonAreasUseCase,
    GetCommonAreaLinkedRoomsUseCase,
    SetCommonAreaLinkedRoomsUseCase,
  ],
  exports: [
    CreateSpaceGroupUseCase,
    GetSpaceGroupUseCase,
    ListSpaceGroupsUseCase,
    UpdateSpaceGroupUseCase,
    DeleteSpaceGroupUseCase,
    AddSpacesToSpaceGroupUseCase,
    RemoveSpacesFromSpaceGroupUseCase,
    RoomDefaultCommonAreasService,
    GetRoomDefaultCommonAreasUseCase,
    SetRoomDefaultCommonAreasUseCase,
    GetCommonAreaLinkedRoomsUseCase,
    SetCommonAreaLinkedRoomsUseCase,
  ],
})
export class SpaceGroupsModule {}
