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
import { PostMethodDto } from './post-method.dto';
import { Method } from '../../entities/method.entity';
import { User } from 'src/modules/core/user/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/user/queries/get-user/get-user.use-case';
import { PostKeyUseCase } from 'src/modules/core/key/commands/post-key/post-key.use-case';
import { GetLockSlotListByInfrastructureUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot-list-by-infrastructure/get-lock-slot-list-by-infrastructure.use-case';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { Permission } from 'src/modules/core/permission/entities/permission.entity';
import { GetPermissionUseCase } from 'src/modules/core/permission/queries/get-permission/get-permission.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import {
  METHOD_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
  PERMISSION_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/enum.constant';
import { GetMethodUseCase } from '../../queries/get-method/get-method.use-case';
import { GetCardOsAccessCardUpsmParamsUseCase } from 'src/modules/services/cardosaccess/get-cardupsm-params/get-cardupsm-params.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

/**
 * Use case steps:
 * 1. Validate required fields
 * 2. Validate permissionId
 * 3. Validate method type
 * 4. Validate userCreatorId and permissionId
 * 5. Validate validFrom and validTo dates
 * 6. Get LockSlots by spaces and subspaces
 * 7. Create and save the Method
 * 8. Create Keys based on type
 * 9. Get updated Method with keys
 * 10. Send email or SMS
 * 11. Invalidate previous methods if requested
 * 12. Return updated Method
 */

@Injectable({ scope: Scope.REQUEST })
export class PostMethodUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly getLockSlotListByInfrastructureUseCase: GetLockSlotListByInfrastructureUseCase,
    private readonly getCardOsAccessCardUpsmParamsUseCase: GetCardOsAccessCardUpsmParamsUseCase,
    private readonly postKeyUseCase: PostKeyUseCase,
    private readonly getMethodUseCase: GetMethodUseCase,
  ) {}

  async execute(postMethodDto: PostMethodDto): Promise<{ data: Method }> {
    try {
      // INPUT DESTRUCTURING
      const {
        userCreatorId,
        permissionId,
        type,
        email,
        phoneNumber,
        value,
        invalidatePreviousMethods = false,
      } = postMethodDto;

      // INPUT VALIDATION
      if (!userCreatorId || !permissionId) {
        throw new BadRequestException(
          `User Creator Id and Permission Id are required. `,
        );
      }

      // TYPE VALIDATION
      if (
        type !== METHOD_ENTITY_TYPE_ENUM.PASSCODE &&
        type !== METHOD_ENTITY_TYPE_ENUM.MIFARE_CLASSIC
      ) {
        throw new BadRequestException('Type not supported.');
      }

      // RELATIONS VALIDATION
      let userCreator: User = null;
      let permission: Permission = null;

      try {
        const response = await this.getUserUseCase.execute({
          id: userCreatorId,
        });
        userCreator = response.data;
        const response2 = await this.getPermissionUseCase.execute({
          id: permissionId,
          include: [
            PERMISSION_ENTITY_INCLUDE_ENUM.ZONES,
            PERMISSION_ENTITY_INCLUDE_ENUM.FLOORS,
            PERMISSION_ENTITY_INCLUDE_ENUM.SPACES,
            PERMISSION_ENTITY_INCLUDE_ENUM.SUB_SPACES,
          ],
        });
        permission = response2.data;
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('POST /methods', error.message);
        }
      }

      if (!userCreator || !permission) {
        throw new UnprocessableEntityException(
          'User Creator or Permission not found.',
        );
      }

      // DATE VALIDATION
      if (permission.validFrom && permission.validTo) {
        if (permission.validFrom > permission.validTo) {
          throw new BadRequestException('Valid From must be before Valid To.');
        }
      }

      // GET LOCKSLOTS / LOCKS - IN FUTURE, CAN RETURN AN ERROR "Some LockSlots do not have Lock."

      let lockSlots: LockSlot[] = [];

      try {
        lockSlots = await this.getLockSlotListByInfrastructureUseCase.execute({
          spaceIds: permission.spaces.map(space => space.id),
          subSpaceIds: permission.subSpaces.map(subSpace => subSpace.id),
        });
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('POST /methods', error.message);
        }
      }

      if (!lockSlots || lockSlots.length === 0) {
        throw new UnprocessableEntityException(
          'There are no LockSlots with locks to send a key.',
        );
      }

      const lockSlotsWithLock = lockSlots.filter(item => item.lock !== null);

      if (lockSlotsWithLock.length === 0) {
        throw new UnprocessableEntityException(
          'There are no LockSlots with locks to send a key.',
        );
      }

      // REPOSITORY
      const methodRepository: Repository<Method> =
        await this.repositoryService.getRepository(Method);

      // CREATE MODEL
      const createdMethodModel = methodRepository.create({
        ...postMethodDto,
        permission: permission,
        validFrom: permission.validFrom,
        validTo: permission.validTo,
      });

      createdMethodModel.userCreator = userCreator;
      createdMethodModel.spaces = permission.spaces;
      createdMethodModel.subSpaces = permission.subSpaces;

      // SAVE MODEL TO DATABASE
      let savedMethod = await methodRepository.save(createdMethodModel);

      // CREATE KEYS BASED ON TYPE
      let keyResult: string | null = null;

      if (type === METHOD_ENTITY_TYPE_ENUM.PASSCODE) {
        for (const lockSlot of lockSlotsWithLock) {
          // se crea una llave por cada una
          try {
            await this.postKeyUseCase.execute({
              methodId: savedMethod.id,
              lockSlotId: lockSlot.id,
            });
          } catch (error) {
            this.logger.warn('POST /methods', error.message);
          }
        }
      }

      if (type === METHOD_ENTITY_TYPE_ENUM.MIFARE_CLASSIC) {
        try {
          const cardOsAccessCardUpsmParams =
            await this.getCardOsAccessCardUpsmParamsUseCase.execute({
              lockSlotIds: lockSlotsWithLock.map(lockSlot => lockSlot.id),
              validFrom: savedMethod.validFrom,
              validTo: savedMethod.validTo,
              allowLockOut: true,
              skipWarning: true,
            });

          keyResult = JSON.stringify(cardOsAccessCardUpsmParams);

          for (const lockSlot of lockSlotsWithLock) {
            await this.postKeyUseCase.execute({
              methodId: savedMethod.id,
              lockSlotId: lockSlot.id,
            });
          }
        } catch (error) {
          this.logger.warn('POST /methods', error.message);
        }
      }

      // SAVE KEY RESULT
      savedMethod.keyResult = keyResult;
      savedMethod = await methodRepository.save(savedMethod);

      // QUERY TO GET THE UPDATED METHOD

      const response = await this.getMethodUseCase.execute({
        id: savedMethod.id,
        include: [
          METHOD_ENTITY_INCLUDE_ENUM.USER_CREATOR,
          METHOD_ENTITY_INCLUDE_ENUM.PERMISSION,
          METHOD_ENTITY_INCLUDE_ENUM.KEYS,
          METHOD_ENTITY_INCLUDE_ENUM.SPACES,
          METHOD_ENTITY_INCLUDE_ENUM.SUB_SPACES,
        ],
      });

      const updatedMethod = response.data;

      if (!updatedMethod) {
        throw new UnprocessableEntityException(
          `Method updated with id ${savedMethod.id} not found.`,
        );
      }

      // SEND EMAIL OR SMS
      if (email) {
        // TODO: IMPLEMENT EMAIL SENDING
        this.logger.debug(
          'POST /methods',
          `Sending email to ${email} for method ${updatedMethod.id}`,
        );
      }

      if (phoneNumber) {
        // TODO: IMPLEMENT SMS SENDING
        this.logger.debug(
          'POST /methods',
          `Sending SMS to ${phoneNumber} for method ${updatedMethod.id}`,
        );
      }

      // INVALIDATE PREVIOUS METHODS
      if (invalidatePreviousMethods) {
        // TODO: IMPLEMENT PREVIOUS METHODS INVALIDATION
        this.logger.debug(
          'POST /methods',
          `Invalidating previous methods for permission ${permission.id} . `,
        );
      }

      // RESPONSE
      return {
        data: updatedMethod,
      };
    } catch (error) {
      throw error;
    }
  }
}
