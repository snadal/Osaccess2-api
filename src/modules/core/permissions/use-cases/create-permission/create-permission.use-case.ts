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
import { Floor } from 'src/modules/core/floors/entities/floor.entity';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { CreatePermissionDto } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.dto';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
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
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { ValidationUtils } from 'src/shared/common/utils/validation.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

/**
 * Un user con AccessGroup solo puede tener un permission activo. No requiere proporcionar entidades ni fechas.
 * Si el user no tiene AccessGroup, puede tener múltiples permissions activas. Y el dto debe proveer al menos una de las siguientes entidades: buildingIds, floorIds, spaceIds, subSpaceIds y dates.
 */

/*
  Permission creation flow (step-by-step):
  1) Validate input and load user/profile context.
  2) Resolve related entities (buildings, floors, spaces, subspaces, lock slots).
  3) Validate date range and access group rules.
  4) Create and persist the Permission entity.
  5) Link relations and return the permission response.
*/

@Injectable({ scope: Scope.REQUEST })
export class CreatePermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getSpaceListUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly getProfileUseCase: GetProfileUseCase,
  ) {}

  async execute(
    createPermissionDto: CreatePermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    // GET USER ID FROM REQUEST

    const userFromRequest = (this.request as any).user;
    const createdById = userFromRequest?.id;

    // INPUT DESTRUCTURING

    const {
      ownerId,
      validFrom,
      validTo,
      buildingIds,
      floorIds,
      spaceIds,
      subSpaceIds,
      //skipWarningForInvalidLockSlots = false,
      skipWarningForConflictingPermissions = false,
      invalidateConflictingPermissions = false,
    } = createPermissionDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      createdById,
      ownerId,
    });

    // RELATIONS VALIDATION
    // Throws an error if any of the entities are not found.

    // Minor optimization: avoid unnecessary variables and simplify the flow, but without using Promise.all.
    let createdBy: User = null;
    let owner: User = null;

    try {
      const createdByRes = await this.getUserUseCase.execute({
        id: createdById,
      });
      createdBy = createdByRes.data;

      const ownerRes = await this.getUserUseCase.execute({
        id: ownerId,
        includeRelations: [
          USER_ENTITY_INCLUDE_ENUM.PROFILE,
          USER_ENTITY_INCLUDE_ENUM.OWNED_PERMISSIONS,
        ],
      });
      owner = ownerRes.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('CreatePermissionUseCase', error.message);
      }
    }
    if (!createdBy) {
      throw new UnprocessableEntityException(
        `User created by provided is not valid. `,
      );
    }
    if (!owner) {
      throw new UnprocessableEntityException(
        `User owner provided is not valid. `,
      );
    }

    // If the Owner has extension STAFF_MANAGEMENT, validate that the Owner has an accessGroup.
    // if (
    //   owner.extension === EXTENSION_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT &&
    //   !owner.accessGroup
    // ) {
    //   throw new UnprocessableEntityException(
    //     `User owner provided is not valid. The user must have an accessGroup. `,
    //   );
    // }

    // GET PROFILE WITH RELATIONS
    let profile: Profile = null;

    if (owner.profileId) {
      try {
        const profileRes = await this.getProfileUseCase.execute({
          id: owner.profileId,
        });
        profile = profileRes.data;
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('CreatePermissionUseCase', error.message);
        }
      }

      if (!profile) {
        // If profile doesn't exist, continue without profile-based permissions.
        this.logger.warn(
          'CreatePermissionUseCase',
          'Profile not found. Continue.',
        );
      }
    }

    // If no profile, need to validate that at least one of the entities is provided
    if (!profile) {
      // Manejar los undefined y arrays vacíos
      const hasBuildingIds = buildingIds && buildingIds.length > 0;
      const hasFloorIds = floorIds && floorIds.length > 0;
      const hasSpaceIds = spaceIds && spaceIds.length > 0;
      const hasSubSpaceIds = subSpaceIds && subSpaceIds.length > 0;

      if (!hasBuildingIds && !hasFloorIds && !hasSpaceIds && !hasSubSpaceIds) {
        throw new UnprocessableEntityException(
          `At least one of the following fields must be provided: buildingIds, floorIds, spaceIds, subSpaceIds.`,
        );
      }
    }

    // If no profile, need dates validation
    if (!profile) {
      ValidationUtils.validateDateRange(validFrom, validTo);

      if (validFrom >= validTo) {
        throw new UnprocessableEntityException(
          `The validFrom date must be before the validTo date.`,
        );
      }
    }

    // If no profile, need to validate that at least one of the entities is provided
    if (!profile) {
      // Manejar los undefined y arrays vacíos
      const hasBuildingIds = buildingIds && buildingIds.length > 0;
      const hasFloorIds = floorIds && floorIds.length > 0;
      const hasSpaceIds = spaceIds && spaceIds.length > 0;
      const hasSubSpaceIds = subSpaceIds && subSpaceIds.length > 0;

      if (!hasBuildingIds && !hasFloorIds && !hasSpaceIds && !hasSubSpaceIds) {
        throw new UnprocessableEntityException(
          `At least one of the following fields must be provided: buildingIds, floorIds, spaceIds, subSpaceIds.`,
        );
      }
    }

    // If no profile, need dates validation
    if (!profile) {
      ValidationUtils.validateDateRange(validFrom, validTo);

      if (validFrom >= validTo) {
        throw new UnprocessableEntityException(
          `The validFrom date must be before the validTo date.`,
        );
      }
    }

    // COMBINE IDs FROM DTO AND PROFILE
    // Merge buildingIds, spaceIds, and subSpaceIds from DTO with those from profile

    const combinedBuildingIds = new Set<number>(buildingIds || []);
    const combinedSpaceIds = new Set<number>(spaceIds || []);
    const combinedSubSpaceIds = new Set<number>(subSpaceIds || []);

    if (profile) {
      // Add profile buildings
      if (profile.buildings?.length > 0) {
        profile.buildings.forEach(building =>
          combinedBuildingIds.add(building.id),
        );
      }

      // Add profile spaces
      if (profile.spaces?.length > 0) {
        profile.spaces.forEach(space => combinedSpaceIds.add(space.id));
      }

      // Add profile subSpaces
      if (profile.subSpaces?.length > 0) {
        profile.subSpaces.forEach(subSpace =>
          combinedSubSpaceIds.add(subSpace.id),
        );
      }
    }

    // GET ENTITIES USING COMBINED IDs
    // Throws an error if any of the entities are not found. NO Skip for this error.

    const buildings: Building[] = [];
    const floors: Floor[] = [];
    let spaces: Space[] = [];
    let subSpaces: SubSpace[] = [];

    // TODO: Uncomment when building and floor list use cases are available
    // if (combinedBuildingIds.size > 0) {
    //   const buildingsQuery = await this.getBuildingListUseCase.execute({
    //     ids: Array.from(combinedBuildingIds),
    //   });
    //   buildings = buildingsQuery.data;
    // }
    // if (floorIds?.length > 0) {
    //   const floorsQuery = await this.getFloorListUseCase.execute({
    //     ids: floorIds,
    //   });
    //   floors = floorsQuery.data;
    // }

    if (combinedSpaceIds.size > 0) {
      const spacesQuery = await this.getSpaceListUseCase.execute({
        ids: Array.from(combinedSpaceIds),
      });
      spaces = spacesQuery.data;
    }

    if (combinedSubSpaceIds.size > 0) {
      const subSpacesQuery = await this.listSubSpacesUseCase.execute({
        ids: Array.from(combinedSubSpaceIds),
      });
      subSpaces = subSpacesQuery.data;
    }

    // Validate that at least one of the entities is provided.
    ValidationUtils.validateNonEmptyArray(
      [...buildings, ...floors, ...spaces, ...subSpaces],
      'Infrastructure entities provided',
    );

    // GET LOCKSLOTS WITH LOCKS BY FLOORS, BUILDINGS, SPACES AND SUB SPACES
    // TODO: Throws an error if any of the lockSlots do not have a lock. Skip this error if skipWarningAndCreate is true.

    let lockSlots: LockSlot[] = [];

    const lockSlotResponse = await this.listLockSlotsUseCase.execute({
      buildingIds:
        combinedBuildingIds.size > 0
          ? Array.from(combinedBuildingIds)
          : buildingIds,
      floorIds,
      spaceIds:
        combinedSpaceIds.size > 0 ? Array.from(combinedSpaceIds) : spaceIds,
      subSpaceIds:
        combinedSubSpaceIds.size > 0
          ? Array.from(combinedSubSpaceIds)
          : subSpaceIds,
    });
    lockSlots = lockSlotResponse.data;
    if (!lockSlots || lockSlots.length === 0) {
      throw new UnprocessableEntityException(
        `There is no one valid LockSlot to send a key. `,
      );
    }

    const lockSlotsWithLock = lockSlots.filter(item => item.lock !== null);
    if (lockSlotsWithLock.length === 0) {
      throw new UnprocessableEntityException(
        `There is no one valid LockSlot with a valid Lock to send a key. `,
      );
    }

    // CONFLICT VALIDATION

    // Premise: All permissions with isReserved = true are always reviewed. Where Space and SubSpace with canBeReserved = true are analyzed.
    // SubSpaces inherit the canBeReserved value from Space.
    // In case of Space type room with canBeReserved = false, it is omitted from the list of available rooms in Check-in, similar to "private room" in OSAccess 1.
    // In case of Space type commonarea with canBeReserved = true, it is omitted from the list of available common areas in Check-in. It is added to a special case of commonarea reservation where a Staff could reserve a common area. This being an extra permission to the normal one with isReserved = true.

    const conflictingPermissions: Permission[] = [];

    // Check if the permission is conflicting with an existing permission.
    // TODO: Implement this.
    if (
      conflictingPermissions.length > 0 &&
      skipWarningForConflictingPermissions === false
    ) {
      throw new UnprocessableEntityException(
        `Conflicting permissions found, skipping permission creation. `,
      );
    }

    // INVALIDATE PREVIOUS PERMISSIONS

    // Premise: If it is decided to invalidate, all permissions with isReserved = true are invalidated. Where Space and SubSpace with canBeReserved = true that enter into conflict are analyzed.
    if (invalidateConflictingPermissions === true) {
      this.logger.debug(
        'CreatePermissionUseCase',
        `Invalidate conflicting permissions is true, invalidating previous permissions. `,
      );
      // TODO: Implement this.
    }

    // REPOSITORY

    const permissionRepository: Repository<Permission> =
      await this.repositoryService.getRepository(Permission);

    // CREATE MODEL

    const createdPermissionModel =
      permissionRepository.create(createPermissionDto);

    // ASSIGN DATA TO MODEL

    createdPermissionModel.createdBy = createdBy;
    createdPermissionModel.owner = owner;
    createdPermissionModel.buildings = buildings;
    createdPermissionModel.floors = floors;
    createdPermissionModel.spaces = spaces;
    createdPermissionModel.subSpaces = subSpaces;

    // SAVE NEW MODEL TO DATABASE

    const savedPermission = await permissionRepository.save(
      createdPermissionModel,
    );

    this.logger.debug(
      'CreatePermissionUseCase',
      `User ${createdById} has created a new permission with id ${savedPermission.id} for user ${owner.id} with buildings [${buildings.map(b => b.id).join(', ')}], floors [${floors.map(floor => floor.id).join(', ')}], spaces [${spaces.map(space => space.id).join(', ')}], sub spaces [${subSpaces.map(subSpace => subSpace.id).join(', ')}] for dates from ${validFrom} to ${validTo}`,
    );

    // RESPONSE

    return { data: savedPermission };
  }
}
