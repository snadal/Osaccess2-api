import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessKey } from '../../entities/access-key.entity';
import { AccessKeyPinOnlinePostUpdateService } from '../../shared/access-key-pin-online-post-update.service';
import { GetAccessKeyUseCase } from '../get-access-key/get-access-key.use-case';
import { UpdateAccessKeyDto } from './update-access-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateAccessKeyUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getAccessKeyUseCase: GetAccessKeyUseCase,
    private readonly accessKeyPinOnlinePostUpdateService: AccessKeyPinOnlinePostUpdateService,
  ) {}

  async execute(
    updateAccessKeyDto: UpdateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    // INPUT DESTRUCTURE

    const { id, accessCredentialId, lockSlotId, ...updateData } =
      updateAccessKeyDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING ACCESS_KEY

    let existingAccessKey: AccessKey;
    try {
      const response = await this.getAccessKeyUseCase.execute({ id });
      existingAccessKey = response.data;
    } catch (error) {
      this.logger.warn('PUT /access-keys', error.message);
      throw new NotFoundException(`AccessKey not found.`);
    }

    // VALIDATE RELATIONS

    if (
      accessCredentialId &&
      accessCredentialId !== existingAccessKey.accessCredentialId
    ) {
      const accessCredentialRepository: Repository<AccessCredential> =
        await this.repositoryService.getRepository(AccessCredential);

      try {
        await RepositoryUtils.getEntityByFieldName({
          repository: accessCredentialRepository,
          id: accessCredentialId,
          logger: this.logger,
        });
      } catch {
        throw new UnprocessableEntityException(
          `AccessCredential with ID ${accessCredentialId} not found.`,
        );
      }
    }

    if (lockSlotId && lockSlotId !== existingAccessKey.lockSlotId) {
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

    if (
      Object.keys(updateData).length === 0 &&
      !accessCredentialId &&
      !lockSlotId
    ) {
      return {
        data: existingAccessKey,
      };
    }

    // REPOSITORY

    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);

    // DEACTIVATE EXISTING ACCESS_KEY WITH SAME VALUE
    // If updating the value, deactivate any other active accessKey with the same value
    // This prevents multiple active accessKeys for the same IC card/passcode

    if (updateData.value) {
      const valueQb = keyRepository.createQueryBuilder('accessKey');
      valueQb.where('accessKey.value = :value', { value: updateData.value });
      RepositoryUtils.applyActiveFilter({
        queryBuilder: valueQb,
        alias: 'accessKey',
        includeDeleted: false,
      });
      const [existingAccessKeysWithSameValue] =
        await RepositoryUtils.getEntitiesByQueryBuilder<AccessKey>({
          queryBuilder: valueQb,
          logger: this.logger,
        });

      // Deactivate all accessKeys with the same value except the current one
      const keysToDeactivate = existingAccessKeysWithSameValue.filter(
        key =>
          key.id !== id &&
          key.accessCredentialId !== existingAccessKey.accessCredentialId,
      );

      if (keysToDeactivate.length > 0) {
        for (const key of keysToDeactivate) {
          await RepositoryUtils.save({
            repository: keyRepository,
            entity: { ...key, isActive: false },
            operation: 'deactivating',
            logger: this.logger,
          });
        }

        this.logger.info(
          'PUT /access-keys',
          `Deactivated ${keysToDeactivate.length} existing access-key(s) with value: ${updateData.value}`,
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

    // UPDATE RELATIONS (accessCredentialId, lockSlotId)
    if (accessCredentialId !== undefined) {
      if (accessCredentialId === null) {
        await keyRepository
          .createQueryBuilder()
          .relation(AccessKey, 'access-credential')
          .of(id)
          .set(null);
      } else if (accessCredentialId) {
        await keyRepository
          .createQueryBuilder()
          .relation(AccessKey, 'access-credential')
          .of(id)
          .set(accessCredentialId);
      }
    }

    if (lockSlotId !== undefined) {
      if (lockSlotId === null) {
        await keyRepository
          .createQueryBuilder()
          .relation(AccessKey, 'lockSlot')
          .of(id)
          .set(null);
      } else if (lockSlotId) {
        await keyRepository
          .createQueryBuilder()
          .relation(AccessKey, 'lockSlot')
          .of(id)
          .set(lockSlotId);
      }
    }

    // GET UPDATED ACCESS_KEY
    const updatedAccessKeyResponse = await this.getAccessKeyUseCase.execute({
      id,
    });
    const updated = updatedAccessKeyResponse.data;

    await this.accessKeyPinOnlinePostUpdateService.handlePinOnlineKeyUpdate(id);

    // RESPONSE

    return {
      data: updated,
    };
  }
}
