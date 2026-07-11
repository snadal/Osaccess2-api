import {
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { GetAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/get-access-profile/get-access-profile.use-case';
import { Building } from 'src/modules/core/facilities/infrastructure/buildings/entities/building.entity';
import { ListBuildingsUseCase } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/list-buildings/list-buildings.use-case';
import { Floor } from 'src/modules/core/facilities/infrastructure/floors/entities/floor.entity';
import { ListFloorsUseCase } from 'src/modules/core/facilities/infrastructure/floors/use-cases/list-floors/list-floors.use-case';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { ListSpacesUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/list-spaces/list-spaces.use-case';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/facilities/infrastructure/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import {
  User,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import {
  ACCESS_POLICY_ENTITY_TYPE_ENUM,
  AccessPolicy,
} from '../../entities/access-policy.entity';
import { GetAccessPolicyUseCase } from '../get-access-policy/get-access-policy.use-case';
import { UpdateAccessPolicyDto } from './update-access-policy.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateAccessPolicyUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
    private readonly listBuildingsUseCase: ListBuildingsUseCase,
    private readonly listFloorsUseCase: ListFloorsUseCase,
    private readonly listSpacesUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
  ) {}

  async execute(
    updateAccessPolicyDto: UpdateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    // INPUT DESTRUCTURING

    const {
      id,
      buildingIds,
      floorIds,
      spaceIds,
      subSpaceIds,
      type,
      ...restUpdateData
    } = updateAccessPolicyDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING ACCESS_POLICY

    let existingAccessPolicy: AccessPolicy;
    try {
      const response = await this.getAccessPolicyUseCase.execute({ id });
      existingAccessPolicy = response.data;
    } catch (error) {
      this.logger.warn('PUT /access-policies', error.message);
      throw new NotFoundException('AccessPolicy not found.');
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
        data: existingAccessPolicy,
      };
    }

    const resolvedValidFrom =
      restUpdateData.validFrom ?? existingAccessPolicy.validFrom;
    const resolvedValidTo =
      restUpdateData.validTo ?? existingAccessPolicy.validTo;
    if (resolvedValidFrom && resolvedValidTo) {
      if (new Date(resolvedValidFrom) >= new Date(resolvedValidTo)) {
        throw new UnprocessableEntityException(
          'The validFrom date must be before the validTo date.',
        );
      }
    }

    // Determine current type and if changing to ACCESS_PROFILE_BASED
    const currentType =
      existingAccessPolicy.type || ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL;
    const isChangingToAccessProfileBased =
      type === ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED &&
      currentType !== ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED;

    // GET OWNER USER (to check accessProfile)
    let owner: User = null;
    try {
      const ownerResponse = await this.getUserUseCase.execute({
        id: existingAccessPolicy.ownerId,
        includeRelations: [USER_ENTITY_INCLUDE_ENUM.ACCESS_PROFILE],
      });
      owner = ownerResponse.data;
    } catch (error) {
      this.logger.warn('UpdateAccessPolicyUseCase', error.message);
    }

    // Initialize entity variables
    let buildings: Building[] = existingAccessPolicy.buildings || [];
    let floors: Floor[] = existingAccessPolicy.floors || [];
    let spaces: Space[] = existingAccessPolicy.spaces || [];
    let subSpaces: SubSpace[] = existingAccessPolicy.subSpaces || [];

    // IF CHANGING TO ACCESS_PROFILE_BASED, VALIDATE AND LOAD ACCESS_PROFILE ENTITIES
    if (isChangingToAccessProfileBased) {
      if (!owner?.accessProfileId) {
        throw new UnprocessableEntityException(
          'Cannot change access-policy to ACCESS_PROFILE_BASED: owner user does not have a access-profile.',
        );
      }

      // Load accessProfile with entities
      try {
        const accessProfileResponse =
          await this.getAccessProfileUseCase.execute({
            id: owner.accessProfileId,
          });
        const accessProfile = accessProfileResponse.data;

        if (!accessProfile) {
          throw new UnprocessableEntityException(
            'Cannot change access-policy to ACCESS_PROFILE_BASED: access-profile not found.',
          );
        }

        // Use accessProfile entities (ignore DTO entities)
        buildings = accessProfile.buildings || [];
        floors = [];
        spaces = accessProfile.spaces || [];
        subSpaces = accessProfile.subSpaces || [];

        this.logger.debug(
          'UpdateAccessPolicyUseCase',
          'Changed to ACCESS_PROFILE_BASED: using entities from access-profile.',
        );
      } catch (error) {
        if (error instanceof UnprocessableEntityException) {
          throw error;
        }
        throw new UnprocessableEntityException(
          'Cannot change access-policy to ACCESS_PROFILE_BASED: could not load access-profile.',
        );
      }
    }

    // REPOSITORY

    const accessPolicyRepository: Repository<AccessPolicy> =
      await this.repositoryService.getRepository(AccessPolicy);

    // GET ENTITIES BY IDs (if provided)
    // Throws an error if any of the entities are not found.

    // For ACCESS_PROFILE_BASED, use entities from accessProfile (already set above)
    // For INDIVIDUAL, use DTO entities if provided
    let finalBuildings = buildings;
    let finalFloors = floors;
    let finalSpaces = spaces;
    let finalSubSpaces = subSpaces;

    // If not changing to ACCESS_PROFILE_BASED, check if DTO provides new entities
    if (!isChangingToAccessProfileBased) {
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

    let updatedAccessPolicy: AccessPolicy;

    if (hasRelationUpdates) {
      // When updating relations, use save() but only include relations that are being updated
      const updatedAccessPolicyModel: any = {
        id: existingAccessPolicy.id,
        createdAt: existingAccessPolicy.createdAt,
        updatedAt: existingAccessPolicy.updatedAt,
        ...updateData,
      };

      // Only include relations that are explicitly provided
      if (buildingIds !== undefined) {
        updatedAccessPolicyModel.buildings = finalBuildings;
      }
      if (floorIds !== undefined) {
        updatedAccessPolicyModel.floors = finalFloors;
      }
      if (spaceIds !== undefined) {
        updatedAccessPolicyModel.spaces = finalSpaces;
      }
      if (subSpaceIds !== undefined) {
        updatedAccessPolicyModel.subSpaces = finalSubSpaces;
      }

      updatedAccessPolicy = await RepositoryUtils.save({
        repository: accessPolicyRepository,
        entity: updatedAccessPolicyModel as AccessPolicy,
        operation: 'updating',
        logger: this.logger,
      });
    } else {
      // Only updating simple fields - use update()
      await RepositoryUtils.update({
        repository: accessPolicyRepository,
        criteria: id,
        partialEntity: updateData,
        operation: 'updating',
        logger: this.logger,
      });

      // Reload to get fresh data
      const accessPolicyResponse = await this.getAccessPolicyUseCase.execute({
        id,
      });
      updatedAccessPolicy = accessPolicyResponse.data;
    }

    // RESPONSE

    return { data: updatedAccessPolicy };
  }
}
