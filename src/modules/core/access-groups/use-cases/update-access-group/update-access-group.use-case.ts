import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Floor } from 'src/modules/core/floors/entities/floor.entity';
import { ListFloorsUseCase } from 'src/modules/core/floors/use-cases/list-floors/list-floors.use-case';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { ListSpacesUseCase } from 'src/modules/core/spaces/use-cases/list-spaces/list-spaces.use-case';
import { SubSpace } from 'src/modules/core/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import { ListUsersUseCase } from 'src/modules/core/users/use-cases/list-users/list-users.use-case';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';
import { Zone } from 'src/modules/core/zones/entities/zone.entity';
import { ListZonesUseCase } from 'src/modules/core/zones/use-cases/list-zones/list-zones.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessGroup } from '../../entities/access-group.entity';
import { GetAccessGroupUseCase } from '../get-access-group/get-access-group.use-case';
import { UpdateAccessGroupDto } from './update-access-group.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateAccessGroupUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getAccessGroupUseCase: GetAccessGroupUseCase,
    private readonly listZonesUseCase: ListZonesUseCase,
    private readonly listFloorsUseCase: ListFloorsUseCase,
    private readonly listSpacesUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(
    updateAccessGroupDto: UpdateAccessGroupDto,
  ): Promise<CommonSingleResponseDto<AccessGroup>> {
    // INPUT DESTRUCTURING

    const {
      id,
      zoneIds,
      floorIds,
      spaceIds,
      subSpaceIds,
      userIds,
      ...restUpdateData
    } = updateAccessGroupDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING ACCESS GROUP

    let existingAccessGroup: AccessGroup;
    try {
      const response = await this.getAccessGroupUseCase.execute({ id });
      existingAccessGroup = response.data;
    } catch (error) {
      this.logger.warn('PUT /access-groups', error.message);
      throw new NotFoundException(`Access group not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    if (
      Object.keys(restUpdateData).length === 0 &&
      !zoneIds &&
      !floorIds &&
      !spaceIds &&
      !subSpaceIds &&
      !userIds
    ) {
      return {
        data: existingAccessGroup,
      };
    }

    // REPOSITORY

    const accessGroupRepository: Repository<AccessGroup> =
      await this.repositoryService.getRepository(AccessGroup);

    // GET ENTITIES BY IDs (if provided)
    // Throws an error if any of the entities are not found.

    let zones: Zone[] = existingAccessGroup.zones || [];
    let floors: Floor[] = existingAccessGroup.floors || [];
    let spaces: Space[] = existingAccessGroup.spaces || [];
    let subSpaces: SubSpace[] = existingAccessGroup.subSpaces || [];

    // If zoneIds is provided, replace zones
    if (zoneIds !== undefined) {
      if (zoneIds.length > 0) {
        const zonesQuery = await this.listZonesUseCase.execute({
          ids: zoneIds,
          limit: 1000, // Get all zones
        });
        zones = zonesQuery.data;
      } else {
        zones = [];
      }
    }

    // If floorIds is provided, replace floors
    if (floorIds !== undefined) {
      if (floorIds.length > 0) {
        const floorsQuery = await this.listFloorsUseCase.execute({
          ids: floorIds,
          limit: 1000, // Get all floors
        });
        floors = floorsQuery.data;
      } else {
        floors = [];
      }
    }

    // If spaceIds is provided, replace spaces
    if (spaceIds !== undefined) {
      if (spaceIds.length > 0) {
        const spacesQuery = await this.listSpacesUseCase.execute({
          ids: spaceIds,
          limit: 1000, // Get all spaces
        });
        spaces = spacesQuery.data;
      } else {
        spaces = [];
      }
    }

    // If subSpaceIds is provided, replace subspaces
    if (subSpaceIds !== undefined) {
      if (subSpaceIds.length > 0) {
        const subSpacesQuery = await this.listSubSpacesUseCase.execute({
          ids: subSpaceIds,
          limit: 1000, // Get all subspaces
        });
        subSpaces = subSpacesQuery.data;
      } else {
        subSpaces = [];
      }
    }

    // UPDATE

    const updatedAccessGroupModel = {
      ...existingAccessGroup,
      ...restUpdateData,
      zones,
      floors,
      spaces,
      subSpaces,
    } as AccessGroup;

    const updatedAccessGroup = await RepositoryUtils.save({
      repository: accessGroupRepository,
      entity: updatedAccessGroupModel,
      operation: 'updating',
      logger: this.logger,
    });

    // HANDLE USERS ASSIGNMENT
    // Since the relation is OneToMany, we need to update each user's accessGroupId
    // If userIds is provided, compare with current users and only update what changed

    if (userIds !== undefined) {
      // Get current user IDs from the access group's userIds relation
      const currentUserIds = existingAccessGroup.userIds || [];
      const newUserIds = userIds || [];

      // Convert to Sets for efficient comparison
      const currentUserIdsSet = new Set(currentUserIds);
      const newUserIdsSet = new Set(newUserIds);

      // Find users to remove (in current but not in new)
      const usersToRemove = currentUserIds.filter(
        userId => !newUserIdsSet.has(userId),
      );

      // Find users to add (in new but not in current)
      const usersToAdd = newUserIds.filter(
        userId => !currentUserIdsSet.has(userId),
      );

      // Remove users that are no longer in the access group
      if (usersToRemove.length > 0) {
        const usersToRemoveQuery = await this.listUsersUseCase.execute({
          ids: usersToRemove,
          limit: 1000,
        });

        for (const user of usersToRemoveQuery.data) {
          await this.updateUserUseCase.execute({
            id: user.id,
            accessGroupId: null,
          });
        }
      }

      // Add new users to the access group
      if (usersToAdd.length > 0) {
        const usersToAddQuery = await this.listUsersUseCase.execute({
          ids: usersToAdd,
          limit: 1000,
        });

        for (const user of usersToAddQuery.data) {
          await this.updateUserUseCase.execute({
            id: user.id,
            accessGroupId: updatedAccessGroup.id,
          });
        }
      }
    }

    // RESPONSE

    return {
      data: updatedAccessGroup,
    };
  }
}
