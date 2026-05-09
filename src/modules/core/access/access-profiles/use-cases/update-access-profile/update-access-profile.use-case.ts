import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Building } from 'src/modules/core/facilities/infrastructure/buildings/entities/building.entity';
import { ListBuildingsUseCase } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/list-buildings/list-buildings.use-case';
import { Floor } from 'src/modules/core/facilities/infrastructure/floors/entities/floor.entity';
import { ListFloorsUseCase } from 'src/modules/core/facilities/infrastructure/floors/use-cases/list-floors/list-floors.use-case';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { ListSpacesUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/list-spaces/list-spaces.use-case';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/facilities/infrastructure/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { ListUsersUseCase } from 'src/modules/core/iam/users/use-cases/list-users/list-users.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import {
  ACCESS_PROFILE_ENTITY_INCLUDE_ENUM,
  AccessProfile,
} from '../../entities/access-profile.entity';
import { GetAccessProfileUseCase } from '../get-access-profile/get-access-profile.use-case';
import { UpdateAccessProfileDto } from './update-access-profile.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateAccessProfileUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
    private readonly listBuildingsUseCase: ListBuildingsUseCase,
    private readonly listFloorsUseCase: ListFloorsUseCase,
    private readonly listSpacesUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  async execute(
    updateAccessProfileDto: UpdateAccessProfileDto,
  ): Promise<CommonSingleResponseDto<AccessProfile>> {
    // INPUT DESTRUCTURING

    const {
      id,
      buildingIds,
      floorIds,
      spaceIds,
      subSpaceIds,
      userIds,
      ...restUpdateData
    } = updateAccessProfileDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING ACCESS_PROFILE

    let existingAccessProfile: AccessProfile;
    try {
      const response = await this.getAccessProfileUseCase.execute({
        id,
        includeRelations: [
          ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.USERS,
          ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.BUILDINGS,
          ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.FLOORS,
          ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.SPACES,
          ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.SUB_SPACES,
        ],
      });
      existingAccessProfile = response.data;
    } catch (error) {
      this.logger.warn('PUT /access-profiles', error.message);
      throw new NotFoundException(`AccessProfile not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    if (
      Object.keys(restUpdateData).length === 0 &&
      !buildingIds &&
      !floorIds &&
      !spaceIds &&
      !subSpaceIds &&
      !userIds
    ) {
      return {
        data: existingAccessProfile,
      };
    }

    // REPOSITORY

    const accessProfileRepository: Repository<AccessProfile> =
      await this.repositoryService.getRepository(AccessProfile);

    // CONFLICT VALIDATION (if name is being updated)
    // Case-insensitive duplicate check, only among active accessProfiles; exclude current accessProfile
    if (restUpdateData.name) {
      await RepositoryUtils.checkConflictByFieldName({
        repository: accessProfileRepository,
        value: restUpdateData.name,
        fieldName: 'name',
        caseInsensitive: true,
        onlyActive: true,
        activeFieldName: 'isActive',
        excludeId: id,
        idFieldName: 'id',
        logger: this.logger,
      });
    }

    // GET ENTITIES BY IDs (if provided)
    // Throws an error if any of the entities are not found.
    // Only update relations that are explicitly provided in the DTO
    // Preserve existing relations if not provided

    // Initialize with existing relations (preserve if not updating)
    let buildings: Building[] | undefined = existingAccessProfile.buildings;
    let floors: Floor[] | undefined = existingAccessProfile.floors;
    let spaces: Space[] | undefined = existingAccessProfile.spaces;
    let subSpaces: SubSpace[] | undefined = existingAccessProfile.subSpaces;
    let users: User[] | undefined = existingAccessProfile.users;

    // If buildingIds is provided, replace buildings
    if (buildingIds !== undefined) {
      if (buildingIds.length > 0) {
        const buildingsQuery = await this.listBuildingsUseCase.execute({
          ids: buildingIds,
        });
        buildings = buildingsQuery.data;

        // Validate that all requested building IDs were found
        if (buildings.length !== buildingIds.length) {
          const foundBuildingIds = buildings.map(b => b.id);
          const missingBuildingIds = buildingIds.filter(
            buildingId => !foundBuildingIds.includes(buildingId),
          );
          throw new NotFoundException(
            `Buildings with IDs [${missingBuildingIds.join(', ')}] not found.`,
          );
        }
      } else {
        buildings = [];
      }
    }

    // If floorIds is provided, replace floors
    if (floorIds !== undefined) {
      if (floorIds.length > 0) {
        const floorsQuery = await this.listFloorsUseCase.execute({
          ids: floorIds,
        });
        floors = floorsQuery.data;

        // Validate that all requested floor IDs were found
        if (floors.length !== floorIds.length) {
          const foundFloorIds = floors.map(f => f.id);
          const missingFloorIds = floorIds.filter(
            floorId => !foundFloorIds.includes(floorId),
          );
          throw new NotFoundException(
            `Floors with IDs [${missingFloorIds.join(', ')}] not found.`,
          );
        }
      } else {
        floors = [];
      }
    }

    // If spaceIds is provided, replace spaces
    if (spaceIds !== undefined) {
      if (spaceIds.length > 0) {
        const spacesQuery = await this.listSpacesUseCase.execute({
          ids: spaceIds,
        });
        spaces = spacesQuery.data;

        // Validate that all requested space IDs were found
        if (spaces.length !== spaceIds.length) {
          const foundSpaceIds = spaces.map(s => s.id);
          const missingSpaceIds = spaceIds.filter(
            spaceId => !foundSpaceIds.includes(spaceId),
          );
          throw new NotFoundException(
            `Spaces with IDs [${missingSpaceIds.join(', ')}] not found.`,
          );
        }
      } else {
        spaces = [];
      }
    }

    // If subSpaceIds is provided, replace subspaces
    if (subSpaceIds !== undefined) {
      if (subSpaceIds.length > 0) {
        const subSpacesQuery = await this.listSubSpacesUseCase.execute({
          ids: subSpaceIds,
        });
        subSpaces = subSpacesQuery.data;

        // Validate that all requested subspace IDs were found
        if (subSpaces.length !== subSpaceIds.length) {
          const foundSubSpaceIds = subSpaces.map(s => s.id);
          const missingSubSpaceIds = subSpaceIds.filter(
            subSpaceId => !foundSubSpaceIds.includes(subSpaceId),
          );
          throw new NotFoundException(
            `SubSpaces with IDs [${missingSubSpaceIds.join(', ')}] not found.`,
          );
        }
      } else {
        subSpaces = [];
      }
    }

    // If userIds is provided, load users
    if (userIds !== undefined) {
      if (userIds.length > 0) {
        const usersQuery = await this.listUsersUseCase.execute({
          ids: userIds,
        });
        users = usersQuery.data;

        // Validate that all requested user IDs were found
        if (users.length !== userIds.length) {
          const foundUserIds = users.map(u => u.id);
          const missingUserIds = userIds.filter(
            userId => !foundUserIds.includes(userId),
          );
          throw new NotFoundException(
            `Users with IDs [${missingUserIds.join(', ')}] not found.`,
          );
        }
      } else {
        users = [];
      }
    }

    // UPDATE ACCESS_PROFILE
    // Check if we need to update relations (buildings, floors, spaces, subSpaces, users)
    // TypeORM requires save() for relations, but we can use update() for simple fields
    const hasRelationUpdates =
      buildingIds !== undefined ||
      floorIds !== undefined ||
      spaceIds !== undefined ||
      subSpaceIds !== undefined ||
      userIds !== undefined;

    let updatedAccessProfile: AccessProfile;

    if (hasRelationUpdates || Object.keys(restUpdateData).length === 0) {
      // Use save() when updating relations or when only updating relations
      const updatedAccessProfileModel = {
        id: existingAccessProfile.id,
        createdAt: existingAccessProfile.createdAt,
        updatedAt: existingAccessProfile.updatedAt,
        isActive: existingAccessProfile.isActive,
        extension: existingAccessProfile.extension,
        name: existingAccessProfile.name,
        description: existingAccessProfile.description,
        ...restUpdateData,
      } as AccessProfile;

      // Only include relations in the model if they are being explicitly updated
      // This ensures TypeORM only updates the relations we want to change
      // If a relation is not included, TypeORM will preserve the existing relations
      if (buildingIds !== undefined) {
        updatedAccessProfileModel.buildings = buildings || [];
      }
      if (floorIds !== undefined) {
        updatedAccessProfileModel.floors = floors || [];
      }
      if (spaceIds !== undefined) {
        updatedAccessProfileModel.spaces = spaces || [];
      }
      if (subSpaceIds !== undefined) {
        updatedAccessProfileModel.subSpaces = subSpaces || [];
      }
      if (userIds !== undefined) {
        updatedAccessProfileModel.users = users || [];
      }

      updatedAccessProfile = await RepositoryUtils.save({
        repository: accessProfileRepository,
        entity: updatedAccessProfileModel,
        operation: 'updating',
        logger: this.logger,
      });
    } else {
      // Use update() for simple field updates (more efficient, direct SQL UPDATE)
      await RepositoryUtils.update({
        repository: accessProfileRepository,
        criteria: id,
        partialEntity: restUpdateData,
        operation: 'updating',
        logger: this.logger,
      });

      // Reload the entity to get updated data
      const response = await this.getAccessProfileUseCase.execute({
        id,
        includeRelations: [
          ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.USERS,
          ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.BUILDINGS,
          ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.FLOORS,
          ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.SPACES,
          ACCESS_PROFILE_ENTITY_INCLUDE_ENUM.SUB_SPACES,
        ],
      });
      updatedAccessProfile = response.data;
    }

    // RESPONSE

    return {
      data: updatedAccessProfile,
    };
  }
}
