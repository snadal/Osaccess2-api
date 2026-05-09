import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { CreateAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/create-access-key/create-access-key.use-case';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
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
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly getCardOsAccessCardUpsmParamsUseCase: GetCardOsAccessCardUpsmParamsUseCase,
    private readonly createAccessKeyUseCase: CreateAccessKeyUseCase,
  ) {}

  async execute(
    createIcCardDto: CreateIcCardDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    // INPUT DESTRUCTURING

    const { accessCredentialId } = createIcCardDto;

    // INPUT VALIDATION

    if (!accessCredentialId) {
      throw new BadRequestException('AccessCredential ID is required.');
    }

    // GET ACCESS_CREDENTIAL WITH RELATIONS

    let accessCredential: AccessCredential = null;

    try {
      const accessCredentialResponse =
        await this.getAccessCredentialUseCase.execute({
          id: accessCredentialId,
          includeRelations: [
            ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_POLICY,
            ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.SPACES,
            ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.SUB_SPACES,
          ],
        });
      accessCredential = accessCredentialResponse.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /access-credential/:id/ic-card', error.message);
      }
      throw new NotFoundException(
        `AccessCredential with ID ${accessCredentialId} not found.`,
      );
    }

    if (!accessCredential) {
      throw new NotFoundException(
        `AccessCredential with ID ${accessCredentialId} not found.`,
      );
    }

    // VALIDATE ACCESS_CREDENTIAL TYPE

    if (
      accessCredential.type !==
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_CARD &&
      accessCredential.type !==
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_LOCK
    ) {
      throw new BadRequestException(
        'AccessCredential type must be access-keycardDataOnCard or access-keycardDataOnLock to create an IC card.',
      );
    }

    // GET ACCESS_POLICY WITH SPACES AND SUBSPACES

    if (!accessCredential.accessPolicy) {
      throw new UnprocessableEntityException(
        'AccessCredential does not have a access-policy relation.',
      );
    }

    // GET LOCKSLOTS / LOCKS

    let lockSlots: LockSlot[] = [];

    try {
      const lockSlotResponse = await this.listLockSlotsUseCase.execute({
        spaceIds: accessCredential.spaces?.map(space => space.id) || [],
        subSpaceIds:
          accessCredential.subSpaces?.map(subSpace => subSpace.id) || [],
        checkLockRelation: false, // Get all lock slots, we'll validate manually
      });
      lockSlots = lockSlotResponse.data;
    } catch (error) {
      // Propagate NotFoundException and other errors to frontend
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('POST /access-credential/:id/ic-card', error.message);
      throw new UnprocessableEntityException(
        `Error getting lock slots: ${error.message}`,
      );
    }

    if (!lockSlots || lockSlots.length === 0) {
      throw new UnprocessableEntityException(
        'There are no LockSlots with locks to send a access-key.',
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
        'There are no LockSlots with locks to send a access-key.',
      );
    }

    // REPOSITORY

    const accessCredentialRepository: Repository<AccessCredential> =
      await this.repositoryService.getRepository(AccessCredential);

    // CREATE IC CARD LOGIC

    let keyResult: string | null = null;

    try {
      const cardOsAccessCardUpsmParams =
        await this.getCardOsAccessCardUpsmParamsUseCase.execute({
          lockSlotIds: lockSlotsWithLock.map(lockSlot => lockSlot.id), // Only lockSlots with lock relation are sent.
          validFrom: accessCredential.validFrom,
          validTo: accessCredential.validTo,
          allowLockOut: true,
          skipWarning: true,
        });

      keyResult = JSON.stringify(cardOsAccessCardUpsmParams);

      // CREATE ACCESS_KEYS FOR EACH LOCK SLOT
      for (const lockSlot of lockSlotsWithLock) {
        await this.createAccessKeyUseCase.execute({
          accessCredentialId: accessCredential.id,
          lockSlotId: lockSlot.id,
          value: JSON.stringify(cardOsAccessCardUpsmParams),
        });
      }
    } catch (error) {
      this.logger.warn('POST /access-credential/:id/ic-card', error.message);
    }

    // SAVE ACCESS_KEY RESULT

    accessCredential.keyResult = keyResult;
    const savedAccessCredential = await RepositoryUtils.save({
      repository: accessCredentialRepository,
      entity: accessCredential,
      operation: 'updating',
      logger: this.logger,
    });

    // QUERY TO GET THE UPDATED ACCESS_CREDENTIAL

    const response = await this.getAccessCredentialUseCase.execute({
      id: savedAccessCredential.id,
      includeRelations: [
        ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.CREATED_BY,
        ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_POLICY,
        ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_KEYS,
        ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.SPACES,
        ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.SUB_SPACES,
      ],
    });

    const updatedAccessCredential = response.data;
    if (!updatedAccessCredential) {
      throw new UnprocessableEntityException(
        `AccessCredential updated with id ${savedAccessCredential.id} not found.`,
      );
    }

    // RESPONSE

    return { data: updatedAccessCredential };
  }
}
