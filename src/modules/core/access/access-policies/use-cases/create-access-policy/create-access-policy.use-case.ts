import {
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  ACCESS_POLICY_ENTITY_TYPE_ENUM,
  AccessPolicy,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import {
  CONFLICTING_RESERVATIONS_ERROR_CODE,
  findConflictingReservedAccessPolicies,
  resolveConflictTargetIds,
} from 'src/modules/core/access/access-policies/shared/access-policy-reservation-conflict.util';
import { CreateAccessPolicyDto } from 'src/modules/core/access/access-policies/use-cases/create-access-policy/create-access-policy.dto';
import { DeleteAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/delete-access-policy/delete-access-policy.use-case';
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { GetAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/get-access-profile/get-access-profile.use-case';
import { Building } from 'src/modules/core/facilities/infrastructure/buildings/entities/building.entity';
import { Floor } from 'src/modules/core/facilities/infrastructure/floors/entities/floor.entity';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { ListSpacesUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/list-spaces/list-spaces.use-case';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/facilities/infrastructure/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import {
  User,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ValidationUtils } from 'src/shared/common/utils/validation.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

/**
 * AccessPolicy creation rules:
 *
 * INDIVIDUAL (default):
 * - Can have any combination of entities (buildings, floors, spaces, subSpaces) or be empty.
 * - Can have dates or be empty (for staff to edit later).
 * - AccessProfile is ignored even if owner has one.
 *
 * ACCESS_PROFILE_BASED:
 * - Owner MUST have a accessProfile.
 * - Uses ALL entities from the accessProfile (no overrides from DTO allowed).
 * - Dates can come from DTO or remain empty.
 *
 * Staff (extension STAFF):
 * - Can only have ONE active accessPolicy.
 * - AccessPolicy can be created empty and edited later.
 */

/*
  AccessPolicy creation flow (step-by-step):
  1) Validate input and load user/accessProfile context.
  2) Resolve related entities (buildings, floors, spaces, subspaces, lock slots).
  3) Validate date range and access group rules.
  4) Create and persist the AccessPolicy entity.
  5) Link relations and return the accessPolicy response.
*/

@Injectable({ scope: Scope.REQUEST })
export class CreateAccessPolicyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getSpaceListUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
    private readonly deleteAccessPolicyUseCase: DeleteAccessPolicyUseCase,
  ) {}

  async execute(
    createAccessPolicyDto: CreateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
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
      skipWarningForInvalidLockSlots = false,
      skipWarningForConflictingAccessPolicies = false,
      invalidateConflictingAccessPolicies = false,
      isReserved = false,
      extension,
      type = ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
      // DTO-only fields — must not be passed to repository.create (breaks M2M persistence).
      createdById: _createdByIdFromDto,
      invalidatePreviousAccessPolicies: _invalidatePreviousAccessPolicies,
      ...accessPolicyScalars
    } = createAccessPolicyDto;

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
          USER_ENTITY_INCLUDE_ENUM.ACCESS_PROFILE,
          USER_ENTITY_INCLUDE_ENUM.OWNED_ACCESS_POLICIES,
        ],
      });
      owner = ownerRes.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('CreateAccessPolicyUseCase', error.message);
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

    // If the Owner has extension STAFF, validate that they only have ONE active accessPolicy
    if (owner.extension === SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      const activeAccessPolicies = owner.ownedAccessPolicies?.filter(
        p => p.isActive !== false,
      );
      if (activeAccessPolicies && activeAccessPolicies.length > 0) {
        throw new UnprocessableEntityException(
          'Staff users can only have one active access-policy. Please update or delete the existing access-policy first.',
        );
      }
    }

    // GET ACCESS_PROFILE WITH RELATIONS
    let accessProfile: AccessProfile = null;
    const isAccessProfileBased =
      type === ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED;

    if (owner.accessProfileId && isAccessProfileBased) {
      try {
        const accessProfileRes = await this.getAccessProfileUseCase.execute({
          id: owner.accessProfileId,
        });
        accessProfile = accessProfileRes.data;
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('CreateAccessPolicyUseCase', error.message);
        }
      }

      if (!accessProfile) {
        throw new UnprocessableEntityException(
          'Cannot create ACCESS_PROFILE_BASED access-policy: AccessProfile not found.',
        );
      }
    }

    // VALIDATION BASED ON TYPE

    // ACCESS_PROFILE_BASED: Must have accessProfile (validated above), use all entities from accessProfile
    if (isAccessProfileBased && accessProfile) {
      this.logger.debug(
        'CreateAccessPolicyUseCase',
        'ACCESS_PROFILE_BASED access-policy: using entities from access-profile.',
      );
    }

    // INDIVIDUAL: AccessProfile is ignored, accessPolicy can be empty or with entities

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

    // ACCESS_PROFILE_BASED: Only use entities from accessProfile (ignore DTO)
    // INDIVIDUAL: Only use entities from DTO (ignore accessProfile)

    let combinedBuildingIds: Set<number>;
    let combinedSpaceIds: Set<number>;
    let combinedSubSpaceIds: Set<number>;

    if (isAccessProfileBased && accessProfile) {
      // ACCESS_PROFILE_BASED: Use entities from accessProfile only
      combinedBuildingIds = new Set<number>();
      combinedSpaceIds = new Set<number>();
      combinedSubSpaceIds = new Set<number>();

      if (accessProfile.buildings?.length > 0) {
        accessProfile.buildings.forEach(building =>
          combinedBuildingIds.add(building.id),
        );
      }
      if (accessProfile.spaces?.length > 0) {
        accessProfile.spaces.forEach(space => combinedSpaceIds.add(space.id));
      }
      if (accessProfile.subSpaces?.length > 0) {
        accessProfile.subSpaces.forEach(subSpace =>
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
    // Only fetch entities if there are IDs to fetch (ACCESS_PROFILE_BASED always has entities from accessProfile, INDIVIDUAL may have empty)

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

    // ACCESS_PROFILE_BASED: Validate that accessProfile has entities
    // INDIVIDUAL: Can be empty, so skip this validation
    if (isAccessProfileBased) {
      ValidationUtils.validateNonEmptyArray(
        [...buildings, ...floors, ...spaces, ...subSpaces],
        'AccessProfile entities',
      );
    }

    // GET LOCKSLOTS WITH LOCKS BY FLOORS, BUILDINGS, SPACES AND SUB SPACES
    // Only validate lockSlots if there are entities (ACCESS_PROFILE_BASED or INDIVIDUAL with entities)
    // Skip for empty INDIVIDUAL accessPolicies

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
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
        limit: -1,
      });
      lockSlots = lockSlotResponse.data;

      const lockSlotsWithLock = (lockSlots ?? []).filter(
        item =>
          (item.lockId !== null && item.lockId !== undefined) ||
          (item.lock !== null && item.lock !== undefined),
      );

      if (!skipWarningForInvalidLockSlots) {
        if (!lockSlots || lockSlots.length === 0) {
          throw new UnprocessableEntityException(
            `There is no valid LockSlot to send a access-key. `,
          );
        }

        if (lockSlotsWithLock.length === 0) {
          throw new UnprocessableEntityException(
            `There is no valid LockSlot with a Lock to send a access-key. `,
          );
        }
      }
    }

    // Reservation conflict check (hotel check-in): overlapping HOTEL stays on the same spaces.

    const accessPolicyRepository: Repository<AccessPolicy> =
      await this.repositoryService.getRepository(AccessPolicy);

    let conflictingAccessPolicies: AccessPolicy[] = [];

    if (isReserved && validFrom && validTo) {
      const { spaceIds: conflictSpaceIds, subSpaceIds: conflictSubSpaceIds } =
        resolveConflictTargetIds(spaces, subSpaces);

      conflictingAccessPolicies = await findConflictingReservedAccessPolicies(
        accessPolicyRepository,
        {
          validFrom,
          validTo,
          targetSpaceIds: conflictSpaceIds,
          targetSubSpaceIds: conflictSubSpaceIds,
          extension,
          includeHotelGuestOwners:
            extension === SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
        },
      );
    }

    if (
      conflictingAccessPolicies.length > 0 &&
      skipWarningForConflictingAccessPolicies === false &&
      invalidateConflictingAccessPolicies === false
    ) {
      throw new UnprocessableEntityException({
        message:
          'Conflicting access-policies found, skipping access-policy creation.',
        extensions: {
          code: CONFLICTING_RESERVATIONS_ERROR_CODE,
          conflictingAccessPolicyIds: conflictingAccessPolicies.map(
            policy => policy.id,
          ),
        },
      });
    }

    if (
      invalidateConflictingAccessPolicies === true &&
      conflictingAccessPolicies.length > 0
    ) {
      this.logger.debug(
        'CreateAccessPolicyUseCase',
        `Invalidate conflicting access-policies is true, invalidating previous access-policies.`,
      );

      for (const conflictingAccessPolicy of conflictingAccessPolicies) {
        await this.deleteAccessPolicyUseCase.execute({
          id: conflictingAccessPolicy.id,
        });
      }
    }

    // CREATE MODEL

    const createdAccessPolicyModel =
      accessPolicyRepository.create(accessPolicyScalars);

    // ASSIGN DATA TO MODEL

    createdAccessPolicyModel.createdBy = createdBy;
    createdAccessPolicyModel.owner = owner;
    createdAccessPolicyModel.buildings = buildings;
    createdAccessPolicyModel.floors = floors;
    createdAccessPolicyModel.spaces = spaces;
    createdAccessPolicyModel.subSpaces = subSpaces;
    createdAccessPolicyModel.type = type;
    createdAccessPolicyModel.validFrom = validFrom;
    createdAccessPolicyModel.validTo = validTo;
    createdAccessPolicyModel.isReserved = isReserved;
    createdAccessPolicyModel.extension = extension;

    // SAVE NEW MODEL TO DATABASE

    const savedAccessPolicy = await RepositoryUtils.save({
      repository: accessPolicyRepository,
      entity: createdAccessPolicyModel,
      operation: 'creating',
      logger: this.logger,
    });

    const persistedAccessPolicy =
      (await accessPolicyRepository.findOne({
        where: { id: savedAccessPolicy.id },
        relations: ['buildings', 'floors', 'spaces', 'subSpaces'],
      })) ?? savedAccessPolicy;

    this.logger.debug(
      'CreateAccessPolicyUseCase',
      `User ${createdById} has created a new ${type} access-policy with id ${persistedAccessPolicy.id} for user ${owner.id} with buildings [${(persistedAccessPolicy.buildings ?? buildings).map(b => b.id).join(', ')}], floors [${(persistedAccessPolicy.floors ?? floors).map(floor => floor.id).join(', ')}], spaces [${(persistedAccessPolicy.spaces ?? spaces).map(space => space.id).join(', ')}], sub spaces [${(persistedAccessPolicy.subSpaces ?? subSpaces).map(subSpace => subSpace.id).join(', ')}] for dates from ${validFrom} to ${validTo}`,
    );

    // RESPONSE

    return { data: persistedAccessPolicy };
  }
}
