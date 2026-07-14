import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  generateScienerTTLockOfflinePasscode,
  ScienerTTLockOfflinePasscodeType,
} from 'src/lib/sciener/tt-lock/scienet-tt-lock-offline-passcode.lib';
import {
  ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
  AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { toTtLockOfflinePasscodeValidityEpochs } from 'src/shared/common/utils/tenant-timezone.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { CreatePinCodeOfflineDto } from './create-pin-code-offline.dto';

/*
  Offline PIN creation flow:
  1) Load the access credential (validFrom/validTo) and lock slot with lock.
  2) Read lock.data (Base64 TT Lock payload) from the database.
  3) Generate a period passcode via generateScienerTTLockOfflinePasscode.
  4) Return the PIN to the caller — it is not persisted on the access key here.

  The PIN is computed locally from lock data; no cloud/Omnilock password API is used.
  See src/lib/sciener/tt-lock/README.md for the date/time contract with PasswordManager.
*/
@Injectable({ scope: Scope.REQUEST })
export class CreatePinCodeOfflineUseCase {
  constructor(
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    createPinCodeOfflineDto: CreatePinCodeOfflineDto,
  ): Promise<{ data: { pinCode: string } }> {
    const { accessCredentialId, lockSlotId } = createPinCodeOfflineDto;

    if (!accessCredentialId || !lockSlotId) {
      throw new BadRequestException(
        'access-credentialId and lockSlotId are required.',
      );
    }

    let accessCredential: AccessCredential;
    try {
      const accessCredentialResponse =
        await this.getAccessCredentialUseCase.execute({
          id: accessCredentialId,
          includeRelations: [
            ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_POLICY,
          ],
        });
      accessCredential = accessCredentialResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreatePinCodeOfflineUseCase',
        'Error getting access-credential',
        error,
      );
      throw new NotFoundException('AccessCredential not found.');
    }

    let lockSlot: LockSlot = null;
    try {
      const lockSlotResponse = await this.getLockSlotUseCase.execute({
        id: lockSlotId,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlot = lockSlotResponse.data;
    } catch (error) {
      this.logger.error(
        'CreatePinCodeOfflineUseCase',
        'Error getting lockSlot',
        error,
      );
    }

    if (!lockSlot || !lockSlot.isActive || !lockSlot.lockId || !lockSlot.lock) {
      throw new UnprocessableEntityException('Lock slot not valid.');
    }

    const lockRepository = await this.repositoryService.getRepository(Lock);
    const lock = await lockRepository
      .createQueryBuilder('lock')
      .addSelect('lock.data')
      .where('lock.id = :id', { id: lockSlot.lockId })
      .getOne();

    if (!lock?.data?.trim()) {
      throw new UnprocessableEntityException(
        'Lock data not valid. lockData is required to generate an offline pin code.',
      );
    }

    const validity = toTtLockOfflinePasscodeValidityEpochs(
      accessCredential.validFrom,
      accessCredential.validTo,
    );

    if (!validity) {
      throw new BadRequestException(
        'Start date and end date are required to generate an offline pin code.',
      );
    }

    const { startDate: begin, endDate: end } = validity;

    this.logger.debug(
      'CreatePinCodeOfflineUseCase',
      `Generating offline pin code for lock slot ${lockSlotId}`,
    );

    try {
      const pinCode = generateScienerTTLockOfflinePasscode(
        lock.data.trim(),
        ScienerTTLockOfflinePasscodeType.PERIOD,
        begin,
        end,
        false,
      );

      return {
        data: { pinCode },
      };
    } catch (error) {
      this.logger.error(
        'CreatePinCodeOfflineUseCase',
        'Error generating offline pin code',
        error,
      );
      throw new UnprocessableEntityException(
        `Failed to generate offline pin code. Error: ${(error as Error).message}`,
      );
    }
  }
}
