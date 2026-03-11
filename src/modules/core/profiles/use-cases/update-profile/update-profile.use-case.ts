import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Building } from 'src/modules/core/buildings/entities/building.entity';
import { ListBuildingsUseCase } from 'src/modules/core/buildings/use-cases/list-buildings/list-buildings.use-case';
import { Floor } from 'src/modules/core/floors/entities/floor.entity';
import { ListFloorsUseCase } from 'src/modules/core/floors/use-cases/list-floors/list-floors.use-case';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { ListSpacesUseCase } from 'src/modules/core/spaces/use-cases/list-spaces/list-spaces.use-case';
import { SubSpace } from 'src/modules/core/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { ListUsersUseCase } from 'src/modules/core/users/use-cases/list-users/list-users.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import {
  Profile,
  PROFILE_ENTITY_INCLUDE_ENUM,
} from '../../entities/profile.entity';
import { GetProfileUseCase } from '../get-profile/get-profile.use-case';
import { UpdateProfileDto } from './update-profile.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateProfileUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly listBuildingsUseCase: ListBuildingsUseCase,
    private readonly listFloorsUseCase: ListFloorsUseCase,
    private readonly listSpacesUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  async execute(
    updateProfileDto: UpdateProfileDto,
  ): Promise<CommonSingleResponseDto<Profile>> {
    // INPUT DESTRUCTURING

    const {
      id,
      buildingIds,
      floorIds,
      spaceIds,
      subSpaceIds,
      userIds,
      ...restUpdateData
    } = updateProfileDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING PROFILE

    let existingProfile: Profile;
    try {
      const response = await this.getProfileUseCase.execute({
        id,
        includeRelations: [
          PROFILE_ENTITY_INCLUDE_ENUM.USERS,
          PROFILE_ENTITY_INCLUDE_ENUM.BUILDINGS,
          PROFILE_ENTITY_INCLUDE_ENUM.FLOORS,
          PROFILE_ENTITY_INCLUDE_ENUM.SPACES,
          PROFILE_ENTITY_INCLUDE_ENUM.SUB_SPACES,
        ],
      });
      existingProfile = response.data;
    } catch (error) {
      this.logger.warn('PUT /profiles', error.message);
      throw new NotFoundException(`Profile not found.`);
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
        data: existingProfile,
      };
    }

    // REPOSITORY

    const profileRepository: Repository<Profile> =
      await this.repositoryService.getRepository(Profile);

    // CONFLICT VALIDATION (if name is being updated)
    // Check for duplicate name, but exclude the current profile from the check
    if (restUpdateData.name && restUpdateData.name !== existingProfile.name) {
      try {
        const existingProfileWithSameName =
          await RepositoryUtils.getEntityByFieldName({
            repository: profileRepository,
            id: restUpdateData.name,
            fieldName: 'name',
            logger: this.logger,
          });

        // If found and it's a different profile, there's a conflict
        if (
          existingProfileWithSameName &&
          existingProfileWithSameName.id !== id
        ) {
          throw new ConflictException(
            `Profile with name '${restUpdateData.name}' already exists.`,
          );
        }
      } catch (error) {
        // If NotFoundException, no conflict exists (which is good)
        if (error instanceof NotFoundException) {
          // No conflict, continue
        } else if (error instanceof ConflictException) {
          // Re-throw conflict exception
          throw error;
        } else {
          // Re-throw other errors
          throw error;
        }
      }
    }

    // GET ENTITIES BY IDs (if provided)
    // Throws an error if any of the entities are not found.
    // Only update relations that are explicitly provided in the DTO
    // Preserve existing relations if not provided

    // Initialize with existing relations (preserve if not updating)
    let buildings: Building[] | undefined = existingProfile.buildings;
    let floors: Floor[] | undefined = existingProfile.floors;
    let spaces: Space[] | undefined = existingProfile.spaces;
    let subSpaces: SubSpace[] | undefined = existingProfile.subSpaces;
    let users: User[] | undefined = existingProfile.users;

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

    // UPDATE PROFILE
    // Check if we need to update relations (buildings, floors, spaces, subSpaces, users)
    // TypeORM requires save() for relations, but we can use update() for simple fields
    const hasRelationUpdates =
      buildingIds !== undefined ||
      floorIds !== undefined ||
      spaceIds !== undefined ||
      subSpaceIds !== undefined ||
      userIds !== undefined;

    let updatedProfile: Profile;

    if (hasRelationUpdates || Object.keys(restUpdateData).length === 0) {
      // Use save() when updating relations or when only updating relations
      const updatedProfileModel = {
        id: existingProfile.id,
        createdAt: existingProfile.createdAt,
        updatedAt: existingProfile.updatedAt,
        isActive: existingProfile.isActive,
        extension: existingProfile.extension,
        name: existingProfile.name,
        description: existingProfile.description,
        ...restUpdateData,
      } as Profile;

      // Only include relations in the model if they are being explicitly updated
      // This ensures TypeORM only updates the relations we want to change
      // If a relation is not included, TypeORM will preserve the existing relations
      if (buildingIds !== undefined) {
        updatedProfileModel.buildings = buildings || [];
      }
      if (floorIds !== undefined) {
        updatedProfileModel.floors = floors || [];
      }
      if (spaceIds !== undefined) {
        updatedProfileModel.spaces = spaces || [];
      }
      if (subSpaceIds !== undefined) {
        updatedProfileModel.subSpaces = subSpaces || [];
      }
      if (userIds !== undefined) {
        updatedProfileModel.users = users || [];
      }

      updatedProfile = await RepositoryUtils.save({
        repository: profileRepository,
        entity: updatedProfileModel,
        operation: 'updating',
        logger: this.logger,
      });
    } else {
      // Use update() for simple field updates (more efficient, direct SQL UPDATE)
      await RepositoryUtils.update({
        repository: profileRepository,
        criteria: id,
        partialEntity: restUpdateData,
        operation: 'updating',
        logger: this.logger,
      });

      // Reload the entity to get updated data
      const response = await this.getProfileUseCase.execute({
        id,
        includeRelations: [
          PROFILE_ENTITY_INCLUDE_ENUM.USERS,
          PROFILE_ENTITY_INCLUDE_ENUM.BUILDINGS,
          PROFILE_ENTITY_INCLUDE_ENUM.FLOORS,
          PROFILE_ENTITY_INCLUDE_ENUM.SPACES,
          PROFILE_ENTITY_INCLUDE_ENUM.SUB_SPACES,
        ],
      });
      updatedProfile = response.data;
    }

    // RESPONSE

    return {
      data: updatedProfile,
    };
  }
}
