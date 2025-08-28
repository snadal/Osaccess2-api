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

@Injectable({ scope: Scope.REQUEST })
export class PostPermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getSpaceListUseCase: GetSpaceListUseCase,
    private readonly getSubSpaceListUseCase: GetSubSpaceListUseCase,
    private readonly getLockSlotListByInfrastructureUseCase: GetLockSlotListByInfrastructureUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(postPermissionDto: PostPermissionDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        userCreatorId,
        userOwnerId,
        type,
        validFrom,
        validTo,
        zoneIds,
        floorIds,
        spaceIds,
        subSpaceIds,
        invalidatePreviousPermissions = false,
      } = postPermissionDto;

      // INPUT VALIDATION

      if (!userCreatorId || !userOwnerId || !type || !validFrom || !validTo) {
        throw new BadRequestException(
          `Missing required fields. Please provide required fields. ${this.request.requestId}`,
        );
      }

      if (
        zoneIds?.length === 0 &&
        floorIds?.length === 0 &&
        spaceIds?.length === 0 &&
        subSpaceIds?.length === 0
      ) {
        throw new BadRequestException(
          `At least one of the following fields must be provided: zoneIds, floorIds, spaceIds, subSpaceIds. ${this.request.requestId}`,
        );
      }

      if (validFrom >= validTo) {
        throw new UnprocessableEntityException(
          `The validFrom date must be before the validTo date. ${this.request.requestId}`,
        );
      }

      // RELATIONS VALIDATION

      let userCreator: User = null;
      let userOwner: User = null;

      try {
        userCreator = await this.getUserUseCase.execute({ id: userCreatorId });
        userOwner = await this.getUserUseCase.execute({ id: userOwnerId });
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('POST /permissions', error.message);
        }
      }

      if (!userCreator || !userOwner) {
        throw new UnprocessableEntityException(
          `User Creator or User Owner provided are not valid. ${this.request.requestId}`,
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
          `Floors, Spaces or SubSpaces provided are not valid. ${this.request.requestId}`,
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
          `There is no one LockSlot with Lock to send a key. ${this.request.requestId}`,
        );
      }

      const lockSlotsWithLock = lockSlots.filter(item => item.lock !== null);

      if (lockSlotsWithLock.length === 0) {
        throw new UnprocessableEntityException(
          `There is no one LockSlot with Lock to send a key. ${this.request.requestId}`,
        );
      }

      // CONFLICT VALIDATION

      /* In future, check if block, space or subSpace is already associated with an active permission for the same date range. 
      A warning should be logged, and the permission should not be created, need to pass a flag to the use case to allow or 
      not the creation of the permission. After that, the permission should be created, and the previous permission 
      should be deactivated. */

      // INVALIDATE PREVIOUS PERMISSIONS

      if (invalidatePreviousPermissions) {
        // TODO: Implement this.
        this.logger.debug(
          'POST /permissions',
          `Invalidating previous permissions`,
        );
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

      return savedPermission;
    } catch (error) {
      throw error;
    }
  }
}
