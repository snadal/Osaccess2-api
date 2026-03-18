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
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Key } from '../../entities/key.entity';
import { GetKeyUseCase } from '../get-key/get-key.use-case';
import { UpdateKeyDto } from './update-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getKeyUseCase: GetKeyUseCase,
  ) {}

  async execute(
    updateKeyDto: UpdateKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    // INPUT DESTRUCTURE

    const { id, methodId, lockSlotId, ...updateData } = updateKeyDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING KEY

    let existingKey: Key;
    try {
      const response = await this.getKeyUseCase.execute({ id });
      existingKey = response.data;
    } catch (error) {
      this.logger.warn('PUT /keys', error.message);
      throw new NotFoundException(`Key not found.`);
    }

    // VALIDATE RELATIONS

    if (methodId && methodId !== existingKey.methodId) {
      const methodRepository: Repository<Method> =
        await this.repositoryService.getRepository(Method);

      try {
        await RepositoryUtils.getEntityByFieldName({
          repository: methodRepository,
          id: methodId,
          logger: this.logger,
        });
      } catch {
        throw new UnprocessableEntityException(
          `Method with ID ${methodId} not found.`,
        );
      }
    }

    if (lockSlotId && lockSlotId !== existingKey.lockSlotId) {
      const lockSlotRepository: Repository<LockSlot> =
        await this.repositoryService.getRepository(LockSlot);

      try {
        await RepositoryUtils.getEntityByFieldName({
          repository: lockSlotRepository,
          id: lockSlotId,
          logger: this.logger,
        });
      } catch {
        throw new UnprocessableEntityException(
          `LockSlot with ID ${lockSlotId} not found.`,
        );
      }
    }

    // VALIDATE DATES

    if (updateData.validFrom && updateData.validTo) {
      const validFromDate = new Date(updateData.validFrom);
      const validToDate = new Date(updateData.validTo);
      if (validFromDate >= validToDate) {
        throw new BadRequestException(
          `validFrom date must be before validTo date.`,
        );
      }
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    if (Object.keys(updateData).length === 0 && !methodId && !lockSlotId) {
      return {
        data: existingKey,
      };
    }

    // REPOSITORY

    const keyRepository: Repository<Key> =
      await this.repositoryService.getRepository(Key);

    // DEACTIVATE EXISTING KEY WITH SAME VALUE
    // If updating the value, deactivate any other active key with the same value
    // This prevents multiple active keys for the same IC card/passcode

    if (updateData.value) {
      const existingKeysWithSameValue = await keyRepository.find({
        where: {
          value: updateData.value,
          isActive: true,
        },
      });

      // Deactivate all keys with the same value except the current one
      const keysToDeactivate = existingKeysWithSameValue.filter(
        key => key.id !== id,
      );

      if (keysToDeactivate.length > 0) {
        await keyRepository.save(
          keysToDeactivate.map(key => ({
            ...key,
            isActive: false,
          })),
        );

        this.logger.info(
          'PUT /keys',
          `Deactivated ${keysToDeactivate.length} existing key(s) with value: ${updateData.value}`,
        );
      }
    }

    // UPDATE

    const invalidatedAt =
      updateData.isInvalidated === true && !updateData.invalidatedAt
        ? new Date()
        : updateData.invalidatedAt
          ? new Date(updateData.invalidatedAt)
          : undefined;
    const isInvalidated =
      updateData.isInvalidated !== undefined
        ? updateData.isInvalidated
        : updateData.invalidatedAt
          ? true
          : undefined;

    // Build update data with transformed dates only if provided
    const partialEntity: any = { ...updateData };

    if (updateData.validFrom) {
      partialEntity.validFrom = new Date(updateData.validFrom);
    }
    if (updateData.validTo) {
      partialEntity.validTo = new Date(updateData.validTo);
    }
    if (updateData.recordedAt) {
      partialEntity.recordedAt = new Date(updateData.recordedAt);
    }
    if (invalidatedAt !== undefined) {
      partialEntity.invalidatedAt = invalidatedAt;
    }
    if (isInvalidated !== undefined) {
      partialEntity.isInvalidated = isInvalidated;
    }

    await RepositoryUtils.update({
      repository: keyRepository,
      criteria: id,
      partialEntity,
      operation: 'updating',
      logger: this.logger,
    });

    // UPDATE RELATIONS (methodId, lockSlotId)
    if (methodId !== undefined) {
      if (methodId === null) {
        await keyRepository
          .createQueryBuilder()
          .relation(Key, 'method')
          .of(id)
          .set(null);
      } else if (methodId) {
        await keyRepository
          .createQueryBuilder()
          .relation(Key, 'method')
          .of(id)
          .set(methodId);
      }
    }

    if (lockSlotId !== undefined) {
      if (lockSlotId === null) {
        await keyRepository
          .createQueryBuilder()
          .relation(Key, 'lockSlot')
          .of(id)
          .set(null);
      } else if (lockSlotId) {
        await keyRepository
          .createQueryBuilder()
          .relation(Key, 'lockSlot')
          .of(id)
          .set(lockSlotId);
      }
    }

    // GET UPDATED KEY
    const updatedKeyResponse = await this.getKeyUseCase.execute({ id });
    const updated = updatedKeyResponse.data;

    // RESPONSE

    return {
      data: updated,
    };
  }
}
