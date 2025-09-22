import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  UnprocessableEntityException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { PostPermissionDto } from './post-permission.dto';
import { Permission } from '../../entities/permission.entity';
import { GetPermissionUseCase } from '../../queries/get-permission/get-permission.use-case';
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
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class PostPermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getPermissionUseCase: GetPermissionUseCase,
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
        invalidatePreviousPermissions = false,
        overrideSkipWarning = false,
      } = postPermissionDto;

      // INPUT VALIDATION

      if (!userCreatorId || !userOwnerId || !validFrom || !validTo) {
        throw new BadRequestException(
          `Missing required fields. Please provide required fields. `,
        );
      }

      if (
        zoneIds?.length === 0 &&
        floorIds?.length === 0 &&
        spaceIds?.length === 0 &&
        subSpaceIds?.length === 0
      ) {
        throw new BadRequestException(
          `At least one of the following fields must be provided: zoneIds, floorIds, spaceIds, subSpaceIds. `,
        );
      }

      if (validFrom >= validTo) {
        throw new UnprocessableEntityException(
          `The validFrom date must be before the validTo date. `,
        );
      }

      // RELATIONS VALIDATION

      let userCreator: User = null;
      let userOwner: User = null;

      try {
        const response = await this.getUserUseCase.execute({
          id: userCreatorId,
        });
        userCreator = response.data;
        const response2 = await this.getUserUseCase.execute({
          id: userOwnerId,
        });
        userOwner = response2.data;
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

      let floors: Floor[] = [];
      let spaces: Space[] = [];
      let subSpaces: SubSpace[] = [];

      try {
        if (zoneIds?.length > 0) {
          /* const blocksQuery = await this.getFloorListUseCase.execute({
            ids: blockIds,
          });
          blocks = blocksQuery.data; */
        }

        if (floorIds?.length > 0) {
          /* const blocksQuery = await this.getFloorListUseCase.execute({
            ids: floorIds,
          });
          blocks = blocksQuery.data; */
        }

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
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('POST /permissions', error.message);
        }
      }

      if (
        floors.length === 0 &&
        spaces.length === 0 &&
        subSpaces.length === 0
      ) {
        throw new UnprocessableEntityException(
          `Floors, Spaces or SubSpaces provided are not valid. `,
        );
      }

      // GET LOCKSLOTS / LOCKS - IN FUTURE, CAN RETURN AN ERROR "Some LockSlots do not have Lock."

      let lockSlots: LockSlot[] = [];

      try {
        lockSlots = await this.getLockSlotListByInfrastructureUseCase.execute({
          floorIds,
          zoneIds,
          spaceIds,
          subSpaceIds,
        });
      } catch (error) {
        this.logger.warn('POST /permissions', error.message);
      }

      if (!lockSlots || lockSlots.length === 0) {
        throw new UnprocessableEntityException(
          `There is no one LockSlot with Lock to send a key. `,
        );
      }

      const lockSlotsWithLock = lockSlots.filter(item => item.lock !== null);

      if (lockSlotsWithLock.length === 0) {
        throw new UnprocessableEntityException(
          `There is no one LockSlot with Lock to send a key. `,
        );
      }

      // CONFLICT VALIDATION

      /* In future, check if block, space or subSpace is already associated with an active permission for the same date range. 
      A warning should be logged, and the permission should not be created, need to pass a flag to the use case to allow or 
      not the creation of the permission. After that, the permission should be created, and the previous permission 
      should be deactivated. */

      if (overrideSkipWarning === false) {
        this.logger.debug(
          'POST /permissions',
          `Override skip warning is false, checking for reservation conflicts. `,
        );
        // TODO: Implement this.
      }

      // INVALIDATE PREVIOUS PERMISSIONS

      if (invalidatePreviousPermissions) {
        this.logger.debug(
          'POST /permissions',
          `Invalidating previous permissions`,
        );
        // TODO: Implement this.

        /*

        // INVALIDATE PREVIOUS PERMISSIONS

      if (invalidatePreviousHotelManagementCheckIns) {
        // Obtener todos los permisos de los espacios y subespacios
        const previousPermissions = spaces
          .flatMap(space => space.permissions)
          .concat(subSpaces.flatMap(subSpace => subSpace.permissions));

        this.logger.debug(
          'POST /hotel-management/check-in',
          `Total permissions found: ${previousPermissions.length}`,
        );

        // Filtrar solo los permisos que están activos (no invalidados) y que se solapan con el rango de fechas
        const previousPermissionsToInvalidate = previousPermissions.filter(
          permission => {
            // Verificar que el permiso esté activo
            const isActive = permission.isActive;

            // Verificar solapamiento de fechas: dos rangos se solapan si:
            // - El inicio de uno es anterior o igual al fin del otro Y
            // - El fin de uno es posterior o igual al inicio del otro
            // Esto detecta cualquier tipo de solapamiento entre los rangos
            const hasDateOverlap =
              permission.validFrom <= validTo &&
              permission.validTo >= validFrom;

            return isActive && hasDateOverlap;
          },
        );

        this.logger.debug(
          'POST /hotel-management/check-in',
          `Active permissions to invalidate: ${previousPermissionsToInvalidate.length}`,
        );

        // Invalidar los permisos que se solapan
        for (const permission of previousPermissionsToInvalidate) {
          await this.deletePermissionUseCase.execute({
            id: permission.id,
          });
        }
      }

      */
      }

      // REPOSITORY

      const permissionRepository: Repository<Permission> =
        await this.repositoryService.getRepository(Permission);

      // CREATE MODEL

      const createdPermissionModel =
        permissionRepository.create(postPermissionDto);

      createdPermissionModel.userCreator = userCreator;
      createdPermissionModel.userOwner = userOwner;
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
