import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import {
  Space,
  SPACE_ENTITY_TYPE_ENUM,
} from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { In, Repository } from 'typeorm';

import { SpaceGroup } from '../entities/space-group.entity';
import {
  buildRoomDefaultCommonAreasGroupName,
  parseRoomIdFromDefaultGroupName,
  ROOM_DEFAULT_COMMON_AREAS_GROUP_PREFIX,
} from '../shared/room-default-common-areas.util';

@Injectable({ scope: Scope.REQUEST })
export class RoomDefaultCommonAreasService {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async setRoomDefaultCommonAreas(
    roomId: number,
    commonAreaIds: number[],
  ): Promise<Space[]> {
    const room = await this.getActiveSpace(roomId, SPACE_ENTITY_TYPE_ENUM.ROOM);
    const uniqueCommonAreaIds = [...new Set(commonAreaIds ?? [])];

    await this.validateSpaces(
      uniqueCommonAreaIds,
      SPACE_ENTITY_TYPE_ENUM.COMMON_AREA,
      'common areas',
    );

    const spaceGroupRepository = await this.getSpaceGroupRepository();
    const group = await this.ensureDefaultGroupForRoom(
      spaceGroupRepository,
      room,
    );

    const currentCommonAreaIds = (group.spaces ?? [])
      .filter(
        space =>
          space.id !== room.id &&
          space.type === SPACE_ENTITY_TYPE_ENUM.COMMON_AREA,
      )
      .map(space => space.id);

    const commonAreaIdsToRemove = currentCommonAreaIds.filter(
      commonAreaId => !uniqueCommonAreaIds.includes(commonAreaId),
    );
    const commonAreaIdsToAdd = uniqueCommonAreaIds.filter(
      commonAreaId => !currentCommonAreaIds.includes(commonAreaId),
    );

    const relation = spaceGroupRepository
      .createQueryBuilder()
      .relation(SpaceGroup, 'spaces')
      .of(group.id);

    if (commonAreaIdsToRemove.length > 0) {
      await relation.remove(commonAreaIdsToRemove);
    }

    if (commonAreaIdsToAdd.length > 0) {
      await relation.add(commonAreaIdsToAdd);
    }

    return this.getCommonAreasForRoom(room.id);
  }

  async getRoomDefaultCommonAreas(roomId: number): Promise<Space[]> {
    await this.getActiveSpace(roomId, SPACE_ENTITY_TYPE_ENUM.ROOM);
    return this.getCommonAreasForRoom(roomId);
  }

  async setCommonAreaLinkedRooms(
    commonAreaId: number,
    roomIds: number[],
  ): Promise<Space[]> {
    await this.getActiveSpace(commonAreaId, SPACE_ENTITY_TYPE_ENUM.COMMON_AREA);

    const uniqueRoomIds = [...new Set(roomIds ?? [])];
    await this.validateSpaces(
      uniqueRoomIds,
      SPACE_ENTITY_TYPE_ENUM.ROOM,
      'rooms',
    );

    const currentRoomIds =
      await this.findLinkedRoomIdsForCommonArea(commonAreaId);
    const roomIdsToRemove = currentRoomIds.filter(
      roomId => !uniqueRoomIds.includes(roomId),
    );
    const roomIdsToAdd = uniqueRoomIds.filter(
      roomId => !currentRoomIds.includes(roomId),
    );

    for (const roomId of roomIdsToRemove) {
      await this.removeCommonAreaFromRoomDefaultGroup(roomId, commonAreaId);
    }

    for (const roomId of roomIdsToAdd) {
      await this.addCommonAreaToRoomDefaultGroup(roomId, commonAreaId);
    }

    return this.getLinkedRoomsForCommonArea(commonAreaId);
  }

  async getCommonAreaLinkedRooms(commonAreaId: number): Promise<Space[]> {
    await this.getActiveSpace(commonAreaId, SPACE_ENTITY_TYPE_ENUM.COMMON_AREA);
    return this.getLinkedRoomsForCommonArea(commonAreaId);
  }

  private async getCommonAreasForRoom(roomId: number): Promise<Space[]> {
    const spaceGroupRepository = await this.getSpaceGroupRepository();
    const group = await spaceGroupRepository.findOne({
      where: {
        name: buildRoomDefaultCommonAreasGroupName(roomId),
        isActive: true,
      },
      relations: ['spaces'],
    });

    return (group?.spaces ?? []).filter(
      space =>
        space.id !== roomId &&
        space.type === SPACE_ENTITY_TYPE_ENUM.COMMON_AREA,
    );
  }

  private async getLinkedRoomsForCommonArea(
    commonAreaId: number,
  ): Promise<Space[]> {
    const roomIds = await this.findLinkedRoomIdsForCommonArea(commonAreaId);
    if (roomIds.length === 0) {
      return [];
    }

    const spaceRepository = await this.getSpaceRepository();
    return spaceRepository.find({
      where: {
        id: In(roomIds),
        type: SPACE_ENTITY_TYPE_ENUM.ROOM,
        isActive: true,
      },
    });
  }

  private async findLinkedRoomIdsForCommonArea(
    commonAreaId: number,
  ): Promise<number[]> {
    const spaceGroupRepository = await this.getSpaceGroupRepository();
    const groups = await spaceGroupRepository
      .createQueryBuilder('spaceGroup')
      .innerJoin('spaceGroup.spaces', 'linkedSpace')
      .where('linkedSpace.id = :commonAreaId', { commonAreaId })
      .andWhere('spaceGroup.name LIKE :namePattern', {
        namePattern: `${ROOM_DEFAULT_COMMON_AREAS_GROUP_PREFIX}%`,
      })
      .andWhere('spaceGroup.isActive = :isActive', { isActive: true })
      .getMany();

    return groups
      .map(group => parseRoomIdFromDefaultGroupName(group.name))
      .filter(
        (roomId): roomId is number => roomId !== null && roomId !== undefined,
      );
  }

  private async addCommonAreaToRoomDefaultGroup(
    roomId: number,
    commonAreaId: number,
  ): Promise<void> {
    const room = await this.getActiveSpace(roomId, SPACE_ENTITY_TYPE_ENUM.ROOM);
    const spaceGroupRepository = await this.getSpaceGroupRepository();
    const group = await this.ensureDefaultGroupForRoom(
      spaceGroupRepository,
      room,
    );

    const currentIds = (group.spaces ?? []).map(space => space.id);
    if (currentIds.includes(commonAreaId)) {
      return;
    }

    await spaceGroupRepository
      .createQueryBuilder()
      .relation(SpaceGroup, 'spaces')
      .of(group.id)
      .add(commonAreaId);
  }

  private async removeCommonAreaFromRoomDefaultGroup(
    roomId: number,
    commonAreaId: number,
  ): Promise<void> {
    const spaceGroupRepository = await this.getSpaceGroupRepository();
    const group = await spaceGroupRepository.findOne({
      where: {
        name: buildRoomDefaultCommonAreasGroupName(roomId),
        isActive: true,
      },
    });

    if (!group) {
      return;
    }

    await spaceGroupRepository
      .createQueryBuilder()
      .relation(SpaceGroup, 'spaces')
      .of(group.id)
      .remove(commonAreaId);
  }

  private async ensureDefaultGroupForRoom(
    spaceGroupRepository: Repository<SpaceGroup>,
    room: Space,
  ): Promise<SpaceGroup> {
    const groupName = buildRoomDefaultCommonAreasGroupName(room.id);
    let group = await spaceGroupRepository.findOne({
      where: { name: groupName, isActive: true },
      relations: ['spaces'],
    });

    if (!group) {
      group = spaceGroupRepository.create({ name: groupName });
      group = await RepositoryUtils.save({
        repository: spaceGroupRepository,
        entity: group,
        operation: 'creating',
        logger: this.logger,
      });

      await spaceGroupRepository
        .createQueryBuilder()
        .relation(SpaceGroup, 'spaces')
        .of(group.id)
        .add(room.id);

      group.spaces = [room];
      return group;
    }

    const currentIds = (group.spaces ?? []).map(space => space.id);
    if (!currentIds.includes(room.id)) {
      await spaceGroupRepository
        .createQueryBuilder()
        .relation(SpaceGroup, 'spaces')
        .of(group.id)
        .add(room.id);
    }

    return group;
  }

  private async getActiveSpace(
    id: number,
    expectedType: SPACE_ENTITY_TYPE_ENUM,
  ): Promise<Space> {
    const spaceRepository = await this.getSpaceRepository();
    const space = await spaceRepository.findOne({
      where: { id, isActive: true },
    });

    if (!space) {
      throw new BadRequestException(
        `Space ${id} was not found or is inactive.`,
      );
    }

    if (space.type !== expectedType) {
      throw new BadRequestException(
        `Space ${id} must be of type ${expectedType}.`,
      );
    }

    return space;
  }

  private async validateSpaces(
    ids: number[],
    expectedType: SPACE_ENTITY_TYPE_ENUM,
    label: string,
  ): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    const spaceRepository = await this.getSpaceRepository();
    const spaces = await spaceRepository.find({
      where: { id: In(ids), isActive: true },
      select: ['id', 'type'],
    });

    const foundIds = spaces
      .filter(space => space.type === expectedType)
      .map(space => space.id);
    const missingIds = ids.filter(spaceId => !foundIds.includes(spaceId));

    if (missingIds.length > 0) {
      throw new BadRequestException(
        `Some ${label} were not found, are inactive, or have the wrong type: [${missingIds.join(', ')}].`,
      );
    }
  }

  private async getSpaceRepository(): Promise<Repository<Space>> {
    return this.repositoryService.getRepository(Space);
  }

  private async getSpaceGroupRepository(): Promise<Repository<SpaceGroup>> {
    return this.repositoryService.getRepository(SpaceGroup);
  }
}
