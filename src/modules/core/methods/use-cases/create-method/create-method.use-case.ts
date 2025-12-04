import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  METHOD_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
  PERMISSION_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Key } from 'src/modules/core/keys/entities/key.entity';

import { Method } from '../../entities/method.entity';
import { GetMethodUseCase } from '../get-method/get-method.use-case';
import { CreateMethodDto } from './create-method.dto';

/**
 * Use case steps:
 * 1. Validate required fields
 * 2. Validate permissionId
 * 3. Validate method type | Validate if tenant has Ekey extension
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
export class CreateMethodUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly getMethodUseCase: GetMethodUseCase,
  ) { }

  async execute(
    createMethodDto: CreateMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    // INPUT DESTRUCTURING

    const {
      userCreatorId,
      permissionId,
      type,
      email = null,
      phoneNumber = null,
      invalidatePreviousMethods = false,
    } = createMethodDto;

    // INPUT VALIDATION

    if (!userCreatorId || !permissionId) {
      throw new BadRequestException(
        'User Creator Id and Permission Id are required.',
      );
    }

    // TYPE VALIDATION

    if (
      type !== METHOD_ENTITY_TYPE_ENUM.MIFARE_CLASSIC &&
      type !== METHOD_ENTITY_TYPE_ENUM.PASSCODE &&
      type !== METHOD_ENTITY_TYPE_ENUM.E_KEY
    ) {
      throw new BadRequestException(
        'Type not supported. Only mifareClassic, passcode and ekey are supported.',
      );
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
        includeRelations: [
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
      const lockSlotResponse = await this.listLockSlotsUseCase.execute({
        spaceIds: permission.spaces.map(space => space.id),
        subSpaceIds: permission.subSpaces.map(subSpace => subSpace.id),
      });
      lockSlots = lockSlotResponse.data;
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
      ...createMethodDto,
      permission: permission,
      validFrom: permission.validFrom,
      validTo: permission.validTo,
    });

    createdMethodModel.createdBy = userCreator;
    createdMethodModel.spaces = permission.spaces;
    createdMethodModel.subSpaces = permission.subSpaces;

    // SAVE MODEL TO DATABASE

    let savedMethod = await RepositoryUtils.save({
      repository: methodRepository,
      entity: createdMethodModel,
      operation: 'creating',
      logger: this.logger,
    });

    // CREATE KEYS BASED ON TYPE

    let keyResult: string | null = null;

    /* if (type === METHOD_ENTITY_TYPE_ENUM.PASSCODE) {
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
    } */

    if (type === METHOD_ENTITY_TYPE_ENUM.E_KEY) {
      try {
        // For E-Keys, create a Key in the database for each lockSlot
        // The logic for sending to Omnilock is handled in create-ekey.use-case.ts
        const keyRepository: Repository<Key> =
          await this.repositoryService.getRepository(Key);

        const ekeyResults: Array<{ lockSlotId: number; keyId?: number; externalId?: string }> = [];

        for (const lockSlot of lockSlotsWithLock) {
          try {
            // Create Key directly using the repository
            const createdKeyModel = keyRepository.create({
              methodId: savedMethod.id,
              lockSlotId: lockSlot.id,
              method: savedMethod,
              lockSlot: lockSlot,
              type: savedMethod.type,
              validFrom: savedMethod.validFrom,
              validTo: savedMethod.validTo,
              attempts: 1,
            });

            const savedKey = await RepositoryUtils.save({
              repository: keyRepository,
              entity: createdKeyModel,
              operation: 'creating',
              logger: this.logger,
            });

            // Save ekey information
            ekeyResults.push({
              lockSlotId: lockSlot.id,
              keyId: savedKey.id,
              externalId: lockSlot.lock?.externalId || null,
            });
          } catch (error) {
            ekeyResults.push({
              lockSlotId: lockSlot.id,
            });
          }
        }


      } catch (error) {
        // Error creating E-Keys
      }
    }


    // SAVE KEY RESULT
    savedMethod.keyResult = keyResult;
    savedMethod = await RepositoryUtils.save({
      repository: methodRepository,
      entity: savedMethod,
      operation: 'updating',
      logger: this.logger,
    });

    // QUERY TO GET THE UPDATED METHOD

    const response = await this.getMethodUseCase.execute({
      id: savedMethod.id,
      includeRelations: [
        METHOD_ENTITY_INCLUDE_ENUM.CREATED_BY,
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
        `Invalidating previous methods for permission ${permission.id}.`,
      );
    }

    // RESPONSE

    return { data: updatedMethod };
  }
}
