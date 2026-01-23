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
import { METHOD_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { CreateKeyUseCase } from 'src/modules/core/keys/use-cases/create-key/create-key.use-case';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import {
  METHOD_ENTITY_TYPE_ENUM,
  Method,
} from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { GetCardOsAccessCardUpsmParamsUseCase } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { CreateIcCardDto } from './create-ic-card.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateIcCardUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly getCardOsAccessCardUpsmParamsUseCase: GetCardOsAccessCardUpsmParamsUseCase,
    private readonly createKeyUseCase: CreateKeyUseCase,
  ) {}

  async execute(
    createIcCardDto: CreateIcCardDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    // INPUT DESTRUCTURING

    const { methodId } = createIcCardDto;

    // INPUT VALIDATION

    if (!methodId) {
      throw new BadRequestException('Method ID is required.');
    }

    // GET METHOD WITH RELATIONS

    let method: Method = null;

    try {
      const methodResponse = await this.getMethodUseCase.execute({
        id: methodId,
        includeRelations: [
          METHOD_ENTITY_INCLUDE_ENUM.PERMISSION,
          METHOD_ENTITY_INCLUDE_ENUM.SPACES,
          METHOD_ENTITY_INCLUDE_ENUM.SUB_SPACES,
        ],
      });
      method = methodResponse.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /method/:id/ic-card', error.message);
      }
      throw new NotFoundException(`Method with ID ${methodId} not found.`);
    }

    if (!method) {
      throw new NotFoundException(`Method with ID ${methodId} not found.`);
    }

    // VALIDATE METHOD TYPE

    if (
      method.type !== METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_CARD &&
      method.type !== METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK
    ) {
      throw new BadRequestException(
        'Method type must be keycardDataOnCard or keycardDataOnLock to create an IC card.',
      );
    }

    // GET PERMISSION WITH SPACES AND SUBSPACES

    if (!method.permission) {
      throw new UnprocessableEntityException(
        'Method does not have a permission relation.',
      );
    }

    // GET LOCKSLOTS / LOCKS

    let lockSlots: LockSlot[] = [];

    try {
      const lockSlotResponse = await this.listLockSlotsUseCase.execute({
        spaceIds: method.spaces?.map(space => space.id) || [],
        subSpaceIds: method.subSpaces?.map(subSpace => subSpace.id) || [],
        checkLockRelation: false, // Get all lock slots, we'll validate manually
      });
      lockSlots = lockSlotResponse.data;
    } catch (error) {
      // Propagate NotFoundException and other errors to frontend
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('POST /method/:id/ic-card', error.message);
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
        `Some lock slots do not have lock relation. IDs: ${missingIds}. Please ensure all lock slots have a lock assigned before creating an IC card.`,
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

    // CREATE IC CARD LOGIC

    let keyResult: string | null = null;

    try {
      const cardOsAccessCardUpsmParams =
        await this.getCardOsAccessCardUpsmParamsUseCase.execute({
          lockSlotIds: lockSlotsWithLock.map(lockSlot => lockSlot.id), // Only lockSlots with lock relation are sent.
          validFrom: method.validFrom,
          validTo: method.validTo,
          allowLockOut: true,
          skipWarning: true,
        });

      keyResult = JSON.stringify(cardOsAccessCardUpsmParams);

      // CREATE KEYS FOR EACH LOCK SLOT
      for (const lockSlot of lockSlotsWithLock) {
        await this.createKeyUseCase.execute({
          methodId: method.id,
          lockSlotId: lockSlot.id,
          raw: cardOsAccessCardUpsmParams,
        });
      }
    } catch (error) {
      this.logger.warn('POST /method/:id/ic-card', error.message);
    }

    // SAVE KEY RESULT

    method.keyResult = keyResult;
    const savedMethod = await RepositoryUtils.save({
      repository: methodRepository,
      entity: method,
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

    // RESPONSE

    return { data: updatedMethod };
  }
}
