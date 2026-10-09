import {
  ConflictException,
  HttpException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { DeleteLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/delete-lock/delete-lock.use-case';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { UpdateLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/update-lock-slot/update-lock-slot.use-case';
import { OmnilockGetKeyUseCase } from 'src/modules/integrations/omnilock/modules/keys/use-cases/omnilock-get-key/omnilock-get-key.use-case';
import { OmnilockGetLockDetailUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-get-lock-detail/omnilock-get-lock-detail.use-case';
import { OmnilockInitializeLockUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-initialize-lock/omnilock-initialize-lock.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { CreateLockDto } from './create-lock.dto';

/*
  Lock creation flow (step-by-step):
  1) Validate input fields and target lock slot.
  2) Initialize the lock in Omnilock and fetch lock details.
  3) Create and persist the Lock entity.
  4) Update the lock slot to link the new lock.
  5) Return the created lock.
*/

@Injectable({ scope: Scope.REQUEST })
export class CreateLockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly updateLockSlotUseCase: UpdateLockSlotUseCase,
    private readonly deleteLockUseCase: DeleteLockUseCase,
    private readonly omnilockInitializeLockUseCase: OmnilockInitializeLockUseCase,
    private readonly omnilockGetLockDetailUseCase: OmnilockGetLockDetailUseCase,
    private readonly omnilockGetKeyUseCase: OmnilockGetKeyUseCase,
  ) {}

  async execute(createLockDto: CreateLockDto): Promise<{ data: Lock }> {
    // INPUT DESTRUCTURING

    const {
      lockSlotId,
      data,
      shouldOverride = false,
      manualExternalId,
    } = createLockDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      lockSlotId,
    });

    if (!data && !manualExternalId) {
      throw new UnprocessableEntityException(
        'Missing required fields. Please provide data or manualExternalId.',
      );
    }

    // RELATIONS VALIDATION

    let lockSlot: LockSlot = null;

    try {
      const response = await this.getLockSlotUseCase.execute({
        id: lockSlotId,
        includeNestedParents: true,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlot = response.data;
      this.logger.info(
        'POST /locks',
        `Lock slot found: ${JSON.stringify(lockSlot)}`,
      );
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /locks', error.message);
      }
    }
    if (!lockSlot) {
      throw new UnprocessableEntityException(
        'LockSlot are required to create a Lock.',
      );
    }

    // CONFLICT VALIDATION (only active locks block creation)
    const assignedActiveLock =
      lockSlot.lock !== null &&
      lockSlot.lock !== undefined &&
      lockSlot.lock.isActive !== false;

    if (assignedActiveLock && !shouldOverride) {
      throw new ConflictException(
        `LockSlot with id ${lockSlotId} is already assigned to another Lock.`,
      );
    }

    // DELETE PREVIOUS LOCK IF OVERRIDING
    if (assignedActiveLock && shouldOverride) {
      const previousLockId = lockSlot.lock.id;

      await this.deleteLockUseCase.execute({
        id: previousLockId,
      });

      this.logger.info(
        'POST /locks',
        `Previous lock (id: ${previousLockId}) deleted due to override.`,
      );

      // Refresh lockSlot to get updated state after deletion
      const refreshedResponse = await this.getLockSlotUseCase.execute({
        id: lockSlotId,
        includeNestedParents: true,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlot = refreshedResponse.data;
    }

    // Clear stale lockId left by soft-deleted locks (avoids reusing old PK on insert)
    if (
      !assignedActiveLock &&
      lockSlot.lockId !== null &&
      lockSlot.lockId !== undefined
    ) {
      const lockSlotRepository: Repository<LockSlot> =
        await this.repositoryService.getRepository(LockSlot);

      await lockSlotRepository
        .createQueryBuilder()
        .relation(LockSlot, 'lock')
        .of(lockSlot.id)
        .set(null);

      lockSlot.lockId = null;
      lockSlot.lock = null;
    }

    // NAMING

    let alias: string | null = null;

    //[Space.type] [Space.code] (id: [Space.id]) - [SubSpace.name] (id: [SubSpace.id]) - [LockSlot.name] (id: [LockSlot.id])
    alias = `${lockSlot.subSpace.space.type} ${lockSlot.subSpace.space.code} (id: ${lockSlot.subSpace.space.id}) - ${lockSlot.subSpace.name} (id: ${lockSlot.subSpace.id}) - ${lockSlot.name} (id: ${lockSlot.id})`;

    // POST OMNILLOCK LOCK INITIALIZE

    let externalId = null;
    let omnilockInitializeError: string | null = null;

    if (manualExternalId) {
      // Migration / manual link: reuse an existing Omnilock lock ID.
      // We do NOT call lock/initialize and we do NOT push lockSlot.name to Omnilock.
      // lock.alias is taken from Omnilock lock/detail below; alias push remains manual
      // (POST /v1/lock-slots/:id/push-name-to-omnilock or bulk) when you want to align names.
      externalId = manualExternalId;
    } else {
      try {
        const response = await this.omnilockInitializeLockUseCase.execute({
          data,
          alias,
        });

        externalId = response.data.lockId;
        if (!externalId) {
          omnilockInitializeError =
            'Omnilock lock/initialize succeeded but did not return lockId.';
        }
      } catch (error) {
        omnilockInitializeError = this.resolveOmnilockErrorMessage(error);
        this.logger.warn(
          'POST /locks',
          `Omnilock lock/initialize failed: ${omnilockInitializeError}`,
        );
      }
    }
    if (!externalId) {
      throw new UnprocessableEntityException(
        omnilockInitializeError
          ? `Failed to initialize lock on Omnilock: ${omnilockInitializeError}`
          : 'Failed to initialize lock on Omnilock.',
      );
    }

    // REPOSITORY

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    // CREATE MODEL

    const createdLockModel = lockRepository.create({
      ...(createLockDto.data ? { data: createLockDto.data } : {}),
    });

    createdLockModel.externalId = externalId;
    // All decoded data is stored in the lock. Or call the omnilock lock details.

    let lockDetails: any = null;

    try {
      const response = await this.omnilockGetLockDetailUseCase.execute({
        ID: externalId,
      });
      lockDetails = response.data;
      this.logger.info(
        'POST /locks',
        `Lock details received: ${JSON.stringify(lockDetails)}`,
      );
    } catch (error) {
      this.logger.warn('POST /locks', error.message);
    }
    if (lockDetails) {
      createdLockModel.name = lockDetails.lockName;
      createdLockModel.alias = lockDetails.lockAlias;
      createdLockModel.macAddress = lockDetails.lockMac;
      createdLockModel.featureValue = lockDetails.featureValue;
      createdLockModel.specialValue = lockDetails.specialValue;
      createdLockModel.autoLockTime = lockDetails.autoLockTime;
      createdLockModel.firmwareRevision = lockDetails.firmwareRevision;
      createdLockModel.hasSound = lockDetails.lockSound === 1;
      createdLockModel.timezoneOffset = lockDetails.timezoneRawOffset;
      createdLockModel.buildNo = lockSlot.subSpace.space.floor.building.buildNo;
      createdLockModel.floorNo = lockSlot.subSpace.space.floor.floorNo;
      //createdLockModel.type =
      //createdLockModel.hasResetButton = lockDetails.resetButton === 1;
      //createdLockModel.hasCardReader = lockDetails.cardReader === 1;
      //createdLockModel.hasAccessKeyboard = lockDetails.accessKeyboard === 1;
    }

    // Soft-delete other active locks with the same MAC (reinit of same hardware
    // on another slot left zombies in plazaaragon: locks 4 and 10).
    if (createdLockModel.macAddress) {
      await this.deleteActiveLocksWithSameMac(createdLockModel.macAddress);
    }

    // GET ACCESS_KEY FOR LOCK DATA only when needed:
    // - client didn't provide lockData
    // - manualExternalId was provided (so we can fetch lockData for that lock)
    if (!data && manualExternalId) {
      try {
        const key = await this.omnilockGetKeyUseCase.execute({
          ID: externalId,
        });
        createdLockModel.data = key.data.lockData;
      } catch (error) {
        this.logger.warn('POST /locks', error.message);
      }
    }

    // SAVE MODEL TO DATABASE

    const savedLock = await RepositoryUtils.save({
      repository: lockRepository,
      entity: createdLockModel,
      operation: 'creating',
      logger: this.logger,
    });

    // LINK LOCK SLOT (owning side) + UPDATE INITIALIZATION COUNTER
    // Only lockId and initializationCounter are updated — lockSlot.name is unchanged,
    // so UpdateLockSlotUseCase does not trigger alias push to Omnilock (intentional for
    // manualExternalId / migration flows where Omnilock lockAlias is left as-is).

    await this.updateLockSlotUseCase.execute({
      id: lockSlot.id,
      lockId: savedLock.id,
      initializationCounter: (lockSlot.initializationCounter || 0) + 1,
    });

    // RESPONSE

    return { data: savedLock };
  }

  private async deleteActiveLocksWithSameMac(
    macAddress: string,
  ): Promise<void> {
    const normalizedMac = macAddress.trim().toUpperCase();
    if (!normalizedMac) {
      return;
    }

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    const duplicates = await lockRepository
      .createQueryBuilder('Lock')
      .where('Lock.isActive = :isActive', { isActive: true })
      .andWhere('UPPER(Lock.macAddress) = :mac', { mac: normalizedMac })
      .getMany();

    for (const duplicate of duplicates) {
      this.logger.info(
        'POST /locks',
        `Deleting active lock ${duplicate.id} with duplicate MAC ${normalizedMac}.`,
      );
      try {
        await this.deleteLockUseCase.execute({ id: duplicate.id });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown delete error.';
        this.logger.warn(
          'POST /locks',
          `Failed to delete duplicate-MAC lock ${duplicate.id}: ${message}`,
        );
      }
    }
  }

  private resolveOmnilockErrorMessage(error: unknown): string {
    if (error instanceof HttpException) {
      const response = error.getResponse();
      if (typeof response === 'string' && response.trim()) {
        return response;
      }
      if (response && typeof response === 'object') {
        const message = (response as { message?: string | string[] }).message;
        if (Array.isArray(message) && message.length > 0) {
          return message.join('; ');
        }
        if (typeof message === 'string' && message.trim()) {
          return message;
        }
      }
    }

    if (error instanceof Error && error.message?.trim()) {
      return error.message;
    }

    return 'Unknown Omnilock error.';
  }
}
