import {
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Building } from 'src/modules/core/buildings/entities/building.entity';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Floor } from 'src/modules/core/floors/entities/floor.entity';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import {
  Permission,
  PERMISSION_ENTITY_TYPE_ENUM,
} from 'src/modules/core/permissions/entities/permission.entity';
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
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ValidationUtils } from 'src/shared/common/utils/validation.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

/**
 * Permission creation rules:
 *
 * INDIVIDUAL (default):
 * - Can have any combination of entities (buildings, floors, spaces, subSpaces) or be empty.
 * - Can have dates or be empty (for staff to edit later).
 * - Profile is ignored even if owner has one.
 *
 * PROFILE_BASED:
 * - Owner MUST have a profile.
 * - Uses ALL entities from the profile (no overrides from DTO allowed).
 * - Dates can come from DTO or remain empty.
 *
 * Staff (extension STAFF_MANAGEMENT):
 * - Can only have ONE active permission.
 * - Permission can be created empty and edited later.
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
    private readonly requestContext: RequestContextService,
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

    const userFromRequest = this.requestContext.currentUser;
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
      skipWarningForConflictingPermissions = false,
      invalidateConflictingPermissions = false,
      type = PERMISSION_ENTITY_TYPE_ENUM.INDIVIDUAL,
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

    // If the Owner has extension STAFF_MANAGEMENT, validate that they only have ONE active permission
    if (
      owner.extension ===
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      const activePermissions = owner.ownedPermissions?.filter(
        p => p.isActive !== false,
      );
      if (activePermissions && activePermissions.length > 0) {
        throw new UnprocessableEntityException(
          'Staff users can only have one active permission. Please update or delete the existing permission first.',
        );
      }
    }

    // GET PROFILE WITH RELATIONS
    let profile: Profile = null;
    const isProfileBased = type === PERMISSION_ENTITY_TYPE_ENUM.PROFILE_BASED;

    if (owner.profileId && isProfileBased) {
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
        throw new UnprocessableEntityException(
          'Cannot create PROFILE_BASED permission: Profile not found.',
        );
      }
    }

    // VALIDATION BASED ON TYPE

    // PROFILE_BASED: Must have profile (validated above), use all entities from profile
    if (isProfileBased && profile) {
      this.logger.debug(
        'CreatePermissionUseCase',
        'PROFILE_BASED permission: using entities from profile.',
      );
    }

    // INDIVIDUAL: Profile is ignored, permission can be empty or with entities

    // VALIDATE DATE RANGE IF DATES ARE PROVIDED
    // Only validate if both dates are provided
    if (validFrom && validTo) {
      if (validFrom >= validTo) {
        throw new UnprocessableEntityException(
          'The validFrom date must be before the validTo date.',
        );
      }
    }

    // COMBINE IDs BASED ON TYPE

    // PROFILE_BASED: Only use entities from profile (ignore DTO)
    // INDIVIDUAL: Only use entities from DTO (ignore profile)

    let combinedBuildingIds: Set<number>;
    let combinedSpaceIds: Set<number>;
    let combinedSubSpaceIds: Set<number>;

    if (isProfileBased && profile) {
      // PROFILE_BASED: Use entities from profile only
      combinedBuildingIds = new Set<number>();
      combinedSpaceIds = new Set<number>();
      combinedSubSpaceIds = new Set<number>();

      if (profile.buildings?.length > 0) {
        profile.buildings.forEach(building =>
          combinedBuildingIds.add(building.id),
        );
      }
      if (profile.spaces?.length > 0) {
        profile.spaces.forEach(space => combinedSpaceIds.add(space.id));
      }
      if (profile.subSpaces?.length > 0) {
        profile.subSpaces.forEach(subSpace =>
          combinedSubSpaceIds.add(subSpace.id),
        );
      }
    } else {
      // INDIVIDUAL: Use entities from DTO only
      combinedBuildingIds = new Set<number>(buildingIds || []);
      combinedSpaceIds = new Set<number>(spaceIds || []);
      combinedSubSpaceIds = new Set<number>(subSpaceIds || []);
    }

    // GET ENTITIES USING COMBINED IDs
    // Only fetch entities if there are IDs to fetch (PROFILE_BASED always has entities from profile, INDIVIDUAL may have empty)

    const buildings: Building[] = [];
    const floors: Floor[] = [];

    // Only fetch spaces and subSpaces if there are IDs
    let spaces: Space[] = [];
    let subSpaces: SubSpace[] = [];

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

    // PROFILE_BASED: Validate that profile has entities
    // INDIVIDUAL: Can be empty, so skip this validation
    if (isProfileBased) {
      ValidationUtils.validateNonEmptyArray(
        [...buildings, ...floors, ...spaces, ...subSpaces],
        'Profile entities',
      );
    }

    // GET LOCKSLOTS WITH LOCKS BY FLOORS, BUILDINGS, SPACES AND SUB SPACES
    // Only validate lockSlots if there are entities (PROFILE_BASED or INDIVIDUAL with entities)
    // Skip for empty INDIVIDUAL permissions

    let lockSlots: LockSlot[] = [];

    const hasEntities =
      combinedBuildingIds.size > 0 ||
      (floorIds && floorIds.length > 0) ||
      combinedSpaceIds.size > 0 ||
      combinedSubSpaceIds.size > 0;

    if (hasEntities) {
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
          `There is no valid LockSlot to send a key. `,
        );
      }

      const lockSlotsWithLock = lockSlots.filter(item => item.lock !== null);
      if (lockSlotsWithLock.length === 0) {
        throw new UnprocessableEntityException(
          `There is no valid LockSlot with a Lock to send a key. `,
        );
      }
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
    createdPermissionModel.type = type;

    // SAVE NEW MODEL TO DATABASE

    const savedPermission = await permissionRepository.save(
      createdPermissionModel,
    );

    this.logger.debug(
      'CreatePermissionUseCase',
      `User ${createdById} has created a new ${type} permission with id ${savedPermission.id} for user ${owner.id} with buildings [${buildings.map(b => b.id).join(', ')}], floors [${floors.map(floor => floor.id).join(', ')}], spaces [${spaces.map(space => space.id).join(', ')}], sub spaces [${subSpaces.map(subSpace => subSpace.id).join(', ')}] for dates from ${validFrom} to ${validTo}`,
    );

    // RESPONSE

    return { data: savedPermission };
  }
}
