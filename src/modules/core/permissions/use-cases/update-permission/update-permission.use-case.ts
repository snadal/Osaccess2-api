import {
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Building } from 'src/modules/core/buildings/entities/building.entity';
import { ListBuildingsUseCase } from 'src/modules/core/buildings/use-cases/list-buildings/list-buildings.use-case';
import { Floor } from 'src/modules/core/floors/entities/floor.entity';
import { ListFloorsUseCase } from 'src/modules/core/floors/use-cases/list-floors/list-floors.use-case';
import { GetProfileUseCase } from 'src/modules/core/profiles/use-cases/get-profile/get-profile.use-case';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { ListSpacesUseCase } from 'src/modules/core/spaces/use-cases/list-spaces/list-spaces.use-case';
import { SubSpace } from 'src/modules/core/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import {
  User,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import {
  Permission,
  PERMISSION_ENTITY_TYPE_ENUM,
} from '../../entities/permission.entity';
import { GetPermissionUseCase } from '../get-permission/get-permission.use-case';
import { UpdatePermissionDto } from './update-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdatePermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly listBuildingsUseCase: ListBuildingsUseCase,
    private readonly listFloorsUseCase: ListFloorsUseCase,
    private readonly listSpacesUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
  ) {}

  async execute(
    updatePermissionDto: UpdatePermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    // INPUT DESTRUCTURING

    const {
      id,
      buildingIds,
      floorIds,
      spaceIds,
      subSpaceIds,
      type,
      ...restUpdateData
    } = updatePermissionDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING PERMISSION

    let existingPermission: Permission;
    try {
      const response = await this.getPermissionUseCase.execute({ id });
      existingPermission = response.data;
    } catch (error) {
      this.logger.warn('PUT /permissions', error.message);
      throw new NotFoundException('Permission not found.');
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    if (
      Object.keys(restUpdateData).length === 0 &&
      !buildingIds &&
      !floorIds &&
      !spaceIds &&
      !subSpaceIds &&
      type === undefined
    ) {
      return {
        data: existingPermission,
      };
    }

    // Determine current type and if changing to PROFILE_BASED
    const currentType =
      existingPermission.type || PERMISSION_ENTITY_TYPE_ENUM.INDIVIDUAL;
    const isChangingToProfileBased =
      type === PERMISSION_ENTITY_TYPE_ENUM.PROFILE_BASED &&
      currentType !== PERMISSION_ENTITY_TYPE_ENUM.PROFILE_BASED;

    // GET OWNER USER (to check profile)
    let owner: User = null;
    try {
      const ownerResponse = await this.getUserUseCase.execute({
        id: existingPermission.ownerId,
        includeRelations: [USER_ENTITY_INCLUDE_ENUM.PROFILE],
      });
      owner = ownerResponse.data;
    } catch (error) {
      this.logger.warn('UpdatePermissionUseCase', error.message);
    }

    // Initialize entity variables
    let buildings: Building[] = existingPermission.buildings || [];
    let floors: Floor[] = existingPermission.floors || [];
    let spaces: Space[] = existingPermission.spaces || [];
    let subSpaces: SubSpace[] = existingPermission.subSpaces || [];

    // IF CHANGING TO PROFILE_BASED, VALIDATE AND LOAD PROFILE ENTITIES
    if (isChangingToProfileBased) {
      if (!owner?.profileId) {
        throw new UnprocessableEntityException(
          'Cannot change permission to PROFILE_BASED: owner user does not have a profile.',
        );
      }

      // Load profile with entities
      try {
        const profileResponse = await this.getProfileUseCase.execute({
          id: owner.profileId,
        });
        const profile = profileResponse.data;

        if (!profile) {
          throw new UnprocessableEntityException(
            'Cannot change permission to PROFILE_BASED: profile not found.',
          );
        }

        // Use profile entities (ignore DTO entities)
        buildings = profile.buildings || [];
        floors = [];
        spaces = profile.spaces || [];
        subSpaces = profile.subSpaces || [];

        this.logger.debug(
          'UpdatePermissionUseCase',
          'Changed to PROFILE_BASED: using entities from profile.',
        );
      } catch (error) {
        if (error instanceof UnprocessableEntityException) {
          throw error;
        }
        throw new UnprocessableEntityException(
          'Cannot change permission to PROFILE_BASED: could not load profile.',
        );
      }
    }

    // REPOSITORY

    const permissionRepository: Repository<Permission> =
      await this.repositoryService.getRepository(Permission);

    // GET ENTITIES BY IDs (if provided)
    // Throws an error if any of the entities are not found.

    // For PROFILE_BASED, use entities from profile (already set above)
    // For INDIVIDUAL, use DTO entities if provided
    let finalBuildings = buildings;
    let finalFloors = floors;
    let finalSpaces = spaces;
    let finalSubSpaces = subSpaces;

    // If not changing to PROFILE_BASED, check if DTO provides new entities
    if (!isChangingToProfileBased) {
      // If buildingIds is provided, replace buildings
      if (buildingIds !== undefined) {
        if (buildingIds.length > 0) {
          const buildingsQuery = await this.listBuildingsUseCase.execute({
            ids: buildingIds,
            limit: 1000,
          });
          finalBuildings = buildingsQuery.data;
        } else {
          finalBuildings = [];
        }
      }

      // If floorIds is provided, replace floors
      if (floorIds !== undefined) {
        if (floorIds.length > 0) {
          const floorsQuery = await this.listFloorsUseCase.execute({
            ids: floorIds,
            limit: 1000,
          });
          finalFloors = floorsQuery.data;
        } else {
          finalFloors = [];
        }
      }

      // If spaceIds is provided, replace spaces
      if (spaceIds !== undefined) {
        if (spaceIds.length > 0) {
          const spacesQuery = await this.listSpacesUseCase.execute({
            ids: spaceIds,
            limit: 1000,
          });
          finalSpaces = spacesQuery.data;
        } else {
          finalSpaces = [];
        }
      }

      // If subSpaceIds is provided, replace subspaces
      if (subSpaceIds !== undefined) {
        if (subSpaceIds.length > 0) {
          const subSpacesQuery = await this.listSubSpacesUseCase.execute({
            ids: subSpaceIds,
            limit: 1000,
          });
          finalSubSpaces = subSpacesQuery.data;
        } else {
          finalSubSpaces = [];
        }
      }
    }

    // UPDATE

    // Include type in update data if provided
    const updateData = {
      ...restUpdateData,
      ...(type !== undefined && { type }),
    };

    // Check if we need to update relations
    const hasRelationUpdates =
      buildingIds !== undefined ||
      floorIds !== undefined ||
      spaceIds !== undefined ||
      subSpaceIds !== undefined;

    let updatedPermission: Permission;

    if (hasRelationUpdates) {
      // When updating relations, use save() but only include relations that are being updated
      const updatedPermissionModel: any = {
        id: existingPermission.id,
        createdAt: existingPermission.createdAt,
        updatedAt: existingPermission.updatedAt,
        ...updateData,
      };

      // Only include relations that are explicitly provided
      if (buildingIds !== undefined) {
        updatedPermissionModel.buildings = finalBuildings;
      }
      if (floorIds !== undefined) {
        updatedPermissionModel.floors = finalFloors;
      }
      if (spaceIds !== undefined) {
        updatedPermissionModel.spaces = finalSpaces;
      }
      if (subSpaceIds !== undefined) {
        updatedPermissionModel.subSpaces = finalSubSpaces;
      }

      updatedPermission = await RepositoryUtils.save({
        repository: permissionRepository,
        entity: updatedPermissionModel as Permission,
        operation: 'updating',
        logger: this.logger,
      });
    } else {
      // Only updating simple fields - use update()
      await RepositoryUtils.update({
        repository: permissionRepository,
        criteria: id,
        partialEntity: updateData,
        operation: 'updating',
        logger: this.logger,
      });

      // Reload to get fresh data
      const permissionResponse = await this.getPermissionUseCase.execute({
        id,
      });
      updatedPermission = permissionResponse.data;
    }

    // RESPONSE

    return { data: updatedPermission };
  }
}
