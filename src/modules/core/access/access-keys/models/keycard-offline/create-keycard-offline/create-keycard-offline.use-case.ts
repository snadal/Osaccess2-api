import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { GenerateCardUpsmParamsOutput } from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
import {
  ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { resolveAccessScopeIds } from 'src/modules/core/access/access-credentials/shared/resolve-access-scope-ids.util';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { EnsureTenantOmnilockHotelDataUseCase } from 'src/modules/core/organization/tenant/use-cases/ensure-tenant-omnilock-hotel-data/ensure-tenant-omnilock-hotel-data.use-case';
import { GetCardOsAccessCardUpsmParamsUseCase } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { ResolveKeycardOfflineBlackListUidsService } from '../../../shared/resolve-keycard-offline-blacklist-uids.service';
import { CreateKeycardOfflineDto } from './create-keycard-offline.dto';

/*
  Keycard Offline creation flow (step-by-step):
  1) Validate input.
  2) Load accessCredential (with accessPolicy, spaces, subSpaces) and validate type is KEYCARD_OFFLINE.
  3) Resolve all lock slots in the credential scope and validate the requested lockSlotId.
  4) Resolve invalidated prior card UIDs for the same spaces with overlapping validity.
  5) Generate one UPSM payload with every lock in scope and optional blackList UIDs.
  6) Return the UPSM params — the card encoder writes these to the physical IC card.
*/
@Injectable({ scope: Scope.REQUEST })
export class CreateKeycardOfflineUseCase {
  constructor(
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly ensureTenantOmnilockHotelDataUseCase: EnsureTenantOmnilockHotelDataUseCase,
    private readonly getCardOsAccessCardUpsmParamsUseCase: GetCardOsAccessCardUpsmParamsUseCase,
    private readonly resolveKeycardOfflineBlackListUidsService: ResolveKeycardOfflineBlackListUidsService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    createKeycardOfflineDto: CreateKeycardOfflineDto,
  ): Promise<{ data: GenerateCardUpsmParamsOutput }> {
    // INPUT DESTRUCTURING

    const { accessCredentialId, lockSlotId } = createKeycardOfflineDto;

    // INPUT VALIDATION

    if (!accessCredentialId || !lockSlotId) {
      throw new BadRequestException(
        'accessCredentialId and lockSlotId are required.',
      );
    }

    // ACCESS_CREDENTIAL VALIDATION

    let accessCredential: AccessCredential;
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
      accessCredential = accessCredentialResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreateKeycardOfflineUseCase',
        'Error getting access-credential',
        error instanceof Error ? (error.stack ?? error.message) : String(error),
      );
    }

    if (!accessCredential) {
      throw new NotFoundException('AccessCredential not found.');
    }

    if (
      accessCredential.type !==
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE
    ) {
      throw new BadRequestException(
        'AccessCredential type must be KEYCARD_OFFLINE.',
      );
    }

    if (!accessCredential.validFrom || !accessCredential.validTo) {
      throw new BadRequestException(
        'AccessCredential must have validFrom and validTo dates set.',
      );
    }

    // LOCK SLOTS IN CREDENTIAL SCOPE

    const { spaceIds: policySpaceIds, subSpaceIds: policySubSpaceIds } =
      resolveAccessScopeIds(accessCredential, accessCredential.accessPolicy);

    let allLockSlots;
    try {
      allLockSlots = (
        await this.listLockSlotsUseCase.execute({
          spaceIds: policySpaceIds,
          subSpaceIds: policySubSpaceIds,
          includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
          checkLockRelation: false,
          limit: -1,
        })
      ).data;
    } catch (error) {
      this.logger.error(
        'CreateKeycardOfflineUseCase',
        'Error listing lock slots for access-credential scope',
        error instanceof Error ? (error.stack ?? error.message) : String(error),
      );
      throw new UnprocessableEntityException(
        'Failed to resolve lock slots for keycard offline.',
      );
    }

    const lockSlotsWithLock =
      allLockSlots?.filter(
        lockSlot =>
          (lockSlot.lockId !== null && lockSlot.lockId !== undefined) ||
          (lockSlot.lock !== null && lockSlot.lock !== undefined),
      ) ?? [];

    if (lockSlotsWithLock.length === 0) {
      throw new UnprocessableEntityException(
        allLockSlots?.length
          ? 'There are no LockSlots with locks to generate keycard data.'
          : 'There is no LockSlot in the access-credential scope to generate keycard data.',
      );
    }

    const requestedLockSlot = lockSlotsWithLock.find(
      lockSlot => lockSlot.id === lockSlotId,
    );
    if (!requestedLockSlot?.isActive) {
      throw new UnprocessableEntityException('Lock slot not valid.');
    }

    const lockSlotIds = lockSlotsWithLock.map(lockSlot => lockSlot.id);

    const blackList =
      await this.resolveKeycardOfflineBlackListUidsService.resolve({
        spaceIds: policySpaceIds,
        subSpaceIds: policySubSpaceIds,
        validFrom: accessCredential.validFrom,
        validTo: accessCredential.validTo,
        excludeAccessCredentialId: accessCredentialId,
        extension: accessCredential.extension,
      });

    // GENERATE UPSM PARAMS — one payload with every lock in credential scope

    this.logger.debug(
      'CreateKeycardOfflineUseCase',
      `Generating UPSM params for access-credential ${accessCredentialId} with lock slots [${lockSlotIds.join(', ')}] (requested lockSlot ${lockSlotId})${blackList.length > 0 ? ` and blackList [${blackList.map(entry => `${entry.uid}@${entry.validTo.toISOString()}`).join(', ')}]` : ''}`,
    );

    try {
      await this.ensureTenantOmnilockHotelDataUseCase.execute();

      const upsmParams =
        await this.getCardOsAccessCardUpsmParamsUseCase.execute({
          lockSlotIds,
          blackList: blackList.length > 0 ? blackList : undefined,
          validFrom: accessCredential.validFrom,
          validTo: accessCredential.validTo,
          allowLockOut: true,
          skipWarning: true,
        });

      this.logger.debug(
        'CreateKeycardOfflineUseCase',
        `UPSM params generated successfully for access-credential ${accessCredentialId}`,
      );

      return { data: upsmParams };
    } catch (error) {
      this.logger.error(
        'CreateKeycardOfflineUseCase',
        'Error generating UPSM params',
        error instanceof Error ? (error.stack ?? error.message) : String(error),
      );
      throw new UnprocessableEntityException(
        `Failed to generate keycard offline. Error: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
