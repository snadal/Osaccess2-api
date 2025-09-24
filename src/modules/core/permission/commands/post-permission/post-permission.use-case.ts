import {
  Injectable,
  Scope,
  BadRequestException,
  UnprocessableEntityException,
  Inject,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { PostPermissionDto } from './post-permission.dto';
import { Permission } from '../../entities/permission.entity';
import { User } from 'src/modules/core/user/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/user/queries/get-user/get-user.use-case';
import { Space } from 'src/modules/core/space/entities/space.entity';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { GetSpaceListUseCase } from 'src/modules/core/space/queries/get-space-list/get-space-list.use-case';
import { GetSubSpaceListUseCase } from 'src/modules/core/sub-space/queries/get-sub-space-list/get-sub-space-list.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { GetLockSlotListByInfrastructureUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot-list-by-infrastructure/get-lock-slot-list-by-infrastructure.use-case';
import { Floor } from 'src/modules/core/floor/entities/floor.entity';
import { Zone } from 'src/modules/core/zone/entities/zone.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class PostPermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getSpaceListUseCase: GetSpaceListUseCase,
    private readonly getSubSpaceListUseCase: GetSubSpaceListUseCase,
    private readonly getLockSlotListByInfrastructureUseCase: GetLockSlotListByInfrastructureUseCase,
  ) {}

  async execute(
    postPermissionDto: PostPermissionDto,
  ): Promise<{ data: Permission }> {
    try {
      // INPUT DESTRUCTURE

      const {
        userCreatorId,
        userOwnerId,
        validFrom,
        validTo,
        zoneIds,
        floorIds,
        spaceIds,
        subSpaceIds,
        skipWarningForInvalidLockSlots = false,
        skipWarningForConflictingPermissions = false,
        invalidateConflictingPermissions = false,
      } = postPermissionDto;

      // INPUT VALIDATION

      if (!userCreatorId) {
        throw new BadRequestException(
          `Missing required fields. Please provide required fields. userCreatorId.`,
        );
      }

      if (!userOwnerId || !validFrom || !validTo) {
        throw new BadRequestException(
          `Missing required fields. Please provide required fields. userOwnerId, validFrom, validTo.`,
        );
      }

      if (validFrom >= validTo) {
        throw new UnprocessableEntityException(
          `The validFrom date must be before the validTo date.`,
        );
      }

      if (
        zoneIds?.length === 0 &&
        floorIds?.length === 0 &&
        spaceIds?.length === 0 &&
        subSpaceIds?.length === 0
      ) {
        throw new UnprocessableEntityException(
          `At least one of the following fields must be provided: zoneIds, floorIds, spaceIds, subSpaceIds.`,
        );
      }

      // RELATIONS VALIDATION
      // Throws an error if any of the entities are not found.

      // Optimización menor: evitar variables innecesarias y simplificar el flujo, pero sin usar Promise.all.
      let userCreator: User = null;
      let userOwner: User = null;

      try {
        const creatorRes = await this.getUserUseCase.execute({
          id: userCreatorId,
        });
        userCreator = creatorRes.data;

        const ownerRes = await this.getUserUseCase.execute({ id: userOwnerId });
        userOwner = ownerRes.data;
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('POST /permissions', error.message);
        }
      }

      if (!userCreator || !userOwner) {
        throw new UnprocessableEntityException(
          `User Creator or User Owner provided are not valid. `,
        );
      }

      // GET FLOORS, SPACES AND SUB SPACES ENTITY RELATIONS
      // Throws an error if any of the entities are not found. NO Skip for this error.

      let zones: Zone[] = [];
      let floors: Floor[] = [];
      let spaces: Space[] = [];
      let subSpaces: SubSpace[] = [];

      try {
        /*if (zoneIds?.length > 0) {
           const zonesQuery = await this.getZoneListUseCase.execute({
            ids: zoneIds,
          });
          zones = zonesQuery.data;
        }

        if (floorIds?.length > 0) {
          const floorsQuery = await this.getFloorListUseCase.execute({
            ids: floorIds,
          });
          floors = floorsQuery.data;
        }*/

        if (spaceIds?.length > 0) {
          const spacesQuery = await this.getSpaceListUseCase.execute({
            ids: spaceIds,
          });
          spaces = spacesQuery.data;
        }

        if (subSpaceIds?.length > 0) {
          const subSpacesQuery = await this.getSubSpaceListUseCase.execute({
            ids: subSpaceIds,
          });
          subSpaces = subSpacesQuery.data;
        }
      } catch (error) {
        throw error;
      }

      if (
        zones.length === 0 &&
        floors.length === 0 &&
        spaces.length === 0 &&
        subSpaces.length === 0
      ) {
        throw new UnprocessableEntityException(
          `None of the provided Zones, Floors, Spaces, or SubSpaces are valid.`,
        );
      }

      // GET LOCKSLOTS WITH LOCKS BY FLOORS, ZONES, SPACES AND SUB SPACES
      // TODO: Throws an error if any of the lockSlots do not have a lock. Skip this error if skipWarningAndCreate is true.

      let lockSlots: LockSlot[] = [];

      try {
        lockSlots = await this.getLockSlotListByInfrastructureUseCase.execute({
          floorIds,
          zoneIds,
          spaceIds,
          subSpaceIds,
          //skipWarningForInvalidLockSlots = skipWarningForInvalidLockSlots, // Skip not found lockSlots error.
        });
      } catch (error) {
        throw error;
      }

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

      // Premisa: Siempre se revisan todo los permisos con isReserved = true. Donde se analizan los Space y SubSpace con canBeReserved = true.
      // Los SubSpace heredan el valor de canBeReserved del Space.
      // En caso de Space type room con canBeReserved = false, se omite de la lista de rooms disponibles en Check-in, similar a "habitación privada" en OSAccess 1.
      // En caso de Space type commonarea con canBeReserved = true, se omite de la lista de areas comunes disponibles en Check-in. Se agrega a caso especial de reserva de commonarea donde un Staff podria reservar una area comun. Siendo esto un permiso extra al normal con isReserved = true.

      let conflictingPermissions: Permission[] = [];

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

      // Premisa: Si se decide invalidar, se invalidan todos los permisos con isReserved = true. Donde se analizan los Space y SubSpace con canBeReserved = true que entran en el conflicto.

      if (invalidateConflictingPermissions === true) {
        this.logger.debug(
          'POST /permissions',
          `Invalidate conflicting permissions is true, invalidating previous permissions. `,
        );
        // TODO: Implement this.
      }

      // REPOSITORY

      const permissionRepository: Repository<Permission> =
        await this.repositoryService.getRepository(Permission);

      // CREATE MODEL

      const createdPermissionModel =
        permissionRepository.create(postPermissionDto);

      createdPermissionModel.userCreator = userCreator;
      createdPermissionModel.userOwner = userOwner;
      createdPermissionModel.zones = zones;
      createdPermissionModel.floors = floors;
      createdPermissionModel.spaces = spaces;
      createdPermissionModel.subSpaces = subSpaces;

      // SAVE MODEL TO DATABASE

      const savedPermission = await permissionRepository.save(
        createdPermissionModel,
      );

      // RESPONSE

      return { data: savedPermission };
    } catch (error) {
      throw error;
    }
  }
}
