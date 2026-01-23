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

// import { CreateEKeyUseCase } from '../../models/ekeys/create-ekey/create-ekey.use-case';
import { Method, METHOD_ENTITY_TYPE_ENUM } from '../../entities/method.entity';
import { CreateIcCardUseCase } from '../../models/ic-card/create-ic-card/create-ic-card.use-case';
import { CreatePasscodeUseCase } from '../../models/passcode/create-passcode.use-case';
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
    private readonly createIcCardUseCase: CreateIcCardUseCase,
    private readonly createPasscodeUseCase: CreatePasscodeUseCase,
    // private readonly createEKeyUseCase: CreateEKeyUseCase,
  ) {}

  async execute(
    createMethodDto: CreateMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    // INPUT DESTRUCTURING

    const {
      permissionId,
      type,
      email = null,
      phoneNumber = null,
      invalidatePreviousMethods = false,
    } = createMethodDto;

    // GET USER ID FROM REQUEST

    const userIdFromRequest = (this.request as any).user;
    const userCreatorId = userIdFromRequest?.id;

    // INPUT VALIDATION

    if (!userCreatorId || !permissionId) {
      throw new BadRequestException(
        'User Creator Id and Permission Id are required.',
      );
    }

    // TYPE VALIDATION

    if (
      type !== METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_CARD &&
      type !== METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK &&
      type !== METHOD_ENTITY_TYPE_ENUM.PIN_CODE &&
      type !== METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY
    ) {
      throw new BadRequestException(
        'Type not supported. Only keycardDataOnCard, keycardDataOnLock, pinCode and mobileKey are supported.',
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

    // GET LOCKSLOTS / LOCKS

    let lockSlots: LockSlot[] = [];

    try {
      const lockSlotResponse = await this.listLockSlotsUseCase.execute({
        spaceIds: permission.spaces.map(space => space.id),
        subSpaceIds: permission.subSpaces.map(subSpace => subSpace.id),
        checkLockRelation: false, // Get all lock slots, we'll validate manually
      });
      lockSlots = lockSlotResponse.data;
    } catch (error) {
      // Propagate NotFoundException and other errors to frontend
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('POST /methods', error.message);
      throw new UnprocessableEntityException(
        `Error getting lock slots: ${error.message}`,
      );
    }

    if (!lockSlots || lockSlots.length === 0) {
      throw new UnprocessableEntityException(
        'There are no LockSlots with locks to send a key.',
      );
    }

    // Filter to only use lock slots with lock relation
    const lockSlotsWithLock = lockSlots.filter(item => item.lockId !== null);
    const lockSlotsWithoutLock = lockSlots.filter(item => item.lockId === null);

    // If there are lock slots without lock relation, throw error with details
    if (lockSlotsWithoutLock.length > 0) {
      const missingIds = lockSlotsWithoutLock.map(item => item.id).join(', ');
      throw new BadRequestException(
        `Some lock slots do not have lock relation. IDs: ${missingIds}. Please ensure all lock slots have a lock assigned before creating a method.`,
      );
    }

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

    if (
      type === METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_CARD ||
      type === METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK
    ) {
      try {
        const icCardResponse = await this.createIcCardUseCase.execute({
          methodId: savedMethod.id,
        });
        savedMethod = icCardResponse.data;
        keyResult = savedMethod?.keyResult || null;
      } catch (error) {
        this.logger.warn('POST /methods', error.message);
        // Continue with null keyResult if IC card creation fails
      }
    } else if (type === METHOD_ENTITY_TYPE_ENUM.PIN_CODE) {
      try {
        const passcodeResponse = await this.createPasscodeUseCase.execute({
          methodId: savedMethod.id,
        });
        // The createPasscodeUseCase already saves the method with keyResult
        // Update savedMethod with the result
        savedMethod = passcodeResponse.data;
        keyResult = savedMethod?.keyResult || null;
      } catch (error) {
        this.logger.warn('POST /methods', error.message);
        // Continue with null keyResult if passcode creation fails
      }
    }

    // if (type === METHOD_ENTITY_TYPE_ENUM.E_KEY) {
    //   keyResult = await this.createEKeyUseCase.execute({
    //     methodId: savedMethod.id,
    //     method: savedMethod,
    //     lockSlotsWithLock: lockSlotsWithLock,
    //   });
    // }

    // // SAVE KEY RESULT (only if not already saved by createIcCardUseCase or createPasscodeUseCase)
    if (
      type !== METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_CARD &&
      type !== METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK &&
      type !== METHOD_ENTITY_TYPE_ENUM.PIN_CODE
    ) {
      // savedMethod.keyResult = keyResult;
      // savedMethod = await RepositoryUtils.save({
      //   repository: methodRepository,
      //   entity: savedMethod,
      //   operation: 'updating',
      //   logger: this.logger,
      // });
    }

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
