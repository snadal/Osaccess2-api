import {
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ResolveKeycardOfflineBlackListUidsService } from 'src/modules/core/access/access-keys/shared/resolve-keycard-offline-blacklist-uids.service';
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { EnsureTenantOmnilockHotelDataUseCase } from 'src/modules/core/organization/tenant/use-cases/ensure-tenant-omnilock-hotel-data/ensure-tenant-omnilock-hotel-data.use-case';
import { GetCardOsAccessCardUpsmParamsUseCase } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { buildHotelCheckInPrepareInputHash } from './hotel-check-in-prepare.util';
import { PrepareHotelCheckInResDto } from './prepare-hotel-check-in/prepare-hotel-check-in.dto';

export interface HotelKeycardOfflinePrepareParams {
  spaceIds: number[];
  subSpaceIds: number[];
  validFrom: Date;
  validTo: Date;
  keycardUid?: string | null;
}

@Injectable({ scope: Scope.REQUEST })
export class HotelKeycardOfflinePrepareService {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly resolveKeycardOfflineBlackListUidsService: ResolveKeycardOfflineBlackListUidsService,
    private readonly ensureTenantOmnilockHotelDataUseCase: EnsureTenantOmnilockHotelDataUseCase,
    private readonly getCardOsAccessCardUpsmParamsUseCase: GetCardOsAccessCardUpsmParamsUseCase,
  ) {}

  async execute(
    params: HotelKeycardOfflinePrepareParams,
  ): Promise<PrepareHotelCheckInResDto> {
    const spaceIds = params.spaceIds ?? [];
    const subSpaceIds = params.subSpaceIds ?? [];

    const allLockSlots = (
      await this.listLockSlotsUseCase.execute({
        spaceIds,
        subSpaceIds,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
        includeNestedParents: true,
        checkLockRelation: false,
        limit: -1,
      })
    ).data;
    const lockSlotsWithLock =
      allLockSlots?.filter(
        lockSlot =>
          (lockSlot.lockId !== null && lockSlot.lockId !== undefined) ||
          (lockSlot.lock !== null && lockSlot.lock !== undefined),
      ) ?? [];
    if (lockSlotsWithLock.length === 0) {
      throw new UnprocessableEntityException(
        'There are no LockSlots with locks to generate keycard data.',
      );
    }

    const lockSlotIds = lockSlotsWithLock.map(lockSlot => lockSlot.id);
    const trimmedUid = params.keycardUid?.trim();

    if (!trimmedUid) {
      return {
        precheckinId: null,
        inputHash: buildHotelCheckInPrepareInputHash({
          spaceIds,
          subSpaceIds,
          validFrom: params.validFrom,
          validTo: params.validTo,
          lockSlotIds,
        }),
        status: 'awaiting_uid',
        upsm: null,
        lockSlotIds,
        conflicts: null,
      };
    }

    const blackList =
      await this.resolveKeycardOfflineBlackListUidsService.assertCardUidNotBlacklisted(
        {
          spaceIds,
          subSpaceIds,
          validFrom: params.validFrom,
          validTo: params.validTo,
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
          keycardUid: trimmedUid,
        },
      );

    await this.ensureTenantOmnilockHotelDataUseCase.execute();

    const upsm = await this.getCardOsAccessCardUpsmParamsUseCase.execute({
      lockSlotIds,
      blackList: blackList.length > 0 ? blackList : undefined,
      validFrom: params.validFrom,
      validTo: params.validTo,
      allowLockOut: true,
      skipWarning: true,
    });

    this.logger.debug(
      'HotelKeycardOfflinePrepareService',
      `Prepared UPSM for lock slots [${lockSlotIds.join(', ')}]`,
    );

    return {
      precheckinId: null,
      inputHash: buildHotelCheckInPrepareInputHash({
        spaceIds,
        subSpaceIds,
        validFrom: params.validFrom,
        validTo: params.validTo,
        keycardUid: trimmedUid,
        lockSlotIds,
        upsm,
      }),
      status: 'ready',
      upsm,
      lockSlotIds,
      conflicts: null,
    };
  }
}
