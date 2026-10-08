import {
  Injectable,
  NotFoundException,
  NotImplementedException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  assertCardUpsmUpkeyListAndBlackListEntryLimit,
  CARD_UPSM_MAX_UPKEY_LIST_AND_BLACKLIST_ENTRIES,
  CardUpsmBlackListEntry,
  CardUpsmLockListEntry,
  CardUpsmParamsError,
  generateCardUpsmParams,
  GenerateCardUpsmParamsOutput,
  resolveEffectiveBlackListEntryCount,
} from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { GetCardOsAccessCardUpsmParamsDto } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import {
  toExternalServiceEpochMs,
  toUtcEpochMs,
} from 'src/shared/common/utils/tenant-timezone.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

/**
 * Use case steps:
 * 1. Extract and validate DTO data
 * 2. Get tenant from request
 * 3. Get lockSlots by provided IDs
 * 4. Delegate computation to generateCardUpsmParams() library function
 */

@Injectable({ scope: Scope.REQUEST })
export class GetCardOsAccessCardUpsmParamsUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getCardOsAccessCardUpsmParamsDto: GetCardOsAccessCardUpsmParamsDto,
  ): Promise<GenerateCardUpsmParamsOutput> {
    try {
      const {
        lockSlotIds,
        blackListUids,
        blackList: resolvedBlackList,
        excludeCardUid,
        validFrom,
        validTo,
        allowLockOut,
        skipWarning = false,
      } = getCardOsAccessCardUpsmParamsDto;

      // Validate lockSlotIds
      if (!Array.isArray(lockSlotIds)) {
        throw new NotFoundException('lockSlotIds must be an array.');
      }
      if (lockSlotIds.length === 0) {
        throw new NotImplementedException(
          'No lock slots provided, assuming zone/floor approach - not implemented',
        );
      }

      const blackList =
        resolvedBlackList ??
        (blackListUids?.length > 0
          ? blackListUids.map(uid => ({ uid, validTo }))
          : undefined);

      let blackListEntryCount = 0;
      try {
        blackListEntryCount = resolveEffectiveBlackListEntryCount(
          blackList,
          excludeCardUid ? [excludeCardUid] : undefined,
        );
      } catch (error) {
        if (error instanceof CardUpsmParamsError) {
          throw new UnprocessableEntityException(error.message);
        }
        throw error;
      }

      try {
        assertCardUpsmUpkeyListAndBlackListEntryLimit(
          lockSlotIds.length,
          blackListEntryCount,
        );
      } catch (error) {
        if (error instanceof CardUpsmParamsError) {
          const total = lockSlotIds.length + blackListEntryCount;
          this.logger.warn(
            'GetCardOsAccessCardUpsmParamsUseCase',
            `CardUPSM entry limit exceeded: ${lockSlotIds.length} lock slot(s) + ${blackListEntryCount} blackList UID(s) = ${total} (max ${CARD_UPSM_MAX_UPKEY_LIST_AND_BLACKLIST_ENTRIES}).`,
          );
          throw new UnprocessableEntityException(error.message);
        }
        throw error;
      }

      const invalidIds = lockSlotIds.filter(
        id => !Number.isInteger(id) || id <= 0,
      );
      if (invalidIds.length > 0) {
        throw new NotFoundException(
          `Invalid lockSlotIds: [${invalidIds.join(', ')}]. All IDs must be positive integers.`,
        );
      }

      const tenant = this.requestContext.tenant;
      if (!tenant) {
        throw new NotFoundException('Tenant not found on request.');
      }

      const lockSlotsResponse = await this.listLockSlotsUseCase.execute({
        ids: lockSlotIds,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
        includeNestedParents: true,
        checkLockRelation: false,
        limit: -1,
      });
      const lockSlotsById = new Map(
        (lockSlotsResponse.data ?? []).map(lockSlot => [lockSlot.id, lockSlot]),
      );
      const lockSlots: LockSlot[] = lockSlotIds.map(id => {
        const lockSlot = lockSlotsById.get(id);
        if (!lockSlot) {
          throw new NotFoundException(`LockSlot with ID ${id} not found.`);
        }
        return lockSlot;
      });

      const invalidLocks = lockSlots.filter(ls => ls.lock === null);
      if (!skipWarning && invalidLocks.length > 0) {
        const invalidLockSlotIds = invalidLocks.map(ls => ls.id);
        throw new NotFoundException(
          `LockSlots with ID(s) [${invalidLockSlotIds.join(', ')}] have invalid Locks.`,
        );
      }

      const activeSettings = await getActiveSettings(this.getSettingsUseCase);
      if (!activeSettings?.cardEncoderSectors) {
        throw new NotFoundException(
          'Card encoder sectors not found on settings.',
        );
      }

      const tenantTimeZone = tenant.timeZone ?? 'UTC';
      const validToLocalEpoch = toExternalServiceEpochMs(
        validTo,
        tenantTimeZone,
      );

      const lockSlotSummaries = lockSlots.map(lockSlot => ({
        lockSlotId: lockSlot.id,
        lockId: lockSlot.lock?.id ?? lockSlot.lockId ?? null,
        externalId: lockSlot.lock?.externalId ?? null,
        macAddress: lockSlot.lock?.macAddress ?? null,
        buildNo: lockSlot.subSpace?.space?.floor?.building?.buildNo ?? null,
        floorNo: lockSlot.subSpace?.space?.floor?.floorNo ?? null,
        timezoneOffset: lockSlot.lock?.timezoneOffset ?? null,
      }));

      this.logger.debug(
        'GetCardOsAccessCardUpsmParamsUseCase',
        `CardUPSM input: ${JSON.stringify({
          lockSlotIds,
          lockSlotCount: lockSlots.length,
          validFromUtc: validFrom?.toISOString?.() ?? null,
          validToUtc: validTo?.toISOString?.() ?? null,
          validToUtcEpoch: toUtcEpochMs(validTo),
          validToLocalEpoch,
          allowLockOut,
          skipWarning,
          blackListUids,
          excludeCardUid: excludeCardUid ?? null,
          tenantTimeZone,
          cardEncoderSectors: activeSettings.cardEncoderSectors,
          hasOmnilockHotelData: Boolean(tenant.omnilockHotelData),
          lockSlots: lockSlotSummaries,
        })}`,
      );

      const blackListForGeneration = blackList;

      const result = generateCardUpsmParams({
        lockSlots,
        blackList: blackListForGeneration,
        excludeBlackListUids: excludeCardUid ? [excludeCardUid] : undefined,
        tenant,
        cardEncoderSectors: activeSettings.cardEncoderSectors,
        validFrom,
        validTo,
        allowLockOut,
        useCardOSAccess3GenerateSectorDataV2:
          activeSettings.useCardOSAccess3GenerateSectorDataV2 === true,
      });

      const upkeyEntries =
        result.upkeyList?.[0]?.list?.map((entry: CardUpsmLockListEntry) => ({
          buildNo: entry.buildNo,
          floorNo: entry.floorNo,
          mac: entry.mac,
          startDate: entry.startDate ?? null,
          endDate: entry.endDate,
          allowLockOut: entry.allowLockOut,
          timezoneRawOffset: entry.timezoneRawOffset,
        })) ?? [];

      const blackListEntries =
        result.upkeyList?.[0]?.blackList?.map(
          (entry: CardUpsmBlackListEntry) => ({
            uid: entry.uid,
            endDate: entry.endDate,
          }),
        ) ?? [];

      this.logger.debug(
        'GetCardOsAccessCardUpsmParamsUseCase',
        `CardUPSM output summary: ${JSON.stringify({
          useACR: result.useACR,
          upkeyListCount: result.upkeyList?.length ?? 0,
          lockEntryCount: upkeyEntries.length,
          blackListEntryCount: blackListEntries.length,
          upkeySectors: result.upkeySectors,
          hotelInfoLength: result.hotelInfo?.length ?? 0,
          icKeyLength: result.icKey?.length ?? 0,
          signatureLength: result.signature?.length ?? 0,
          locks: upkeyEntries,
          blackList: blackListEntries,
        })}`,
      );

      return result;
    } catch (error) {
      this.logger.error(
        'GetCardOsAccessCardUpsmParamsUseCase',
        'Error generating CardUpsm params',
        error instanceof Error ? (error.stack ?? error.message) : String(error),
      );
      if (error instanceof CardUpsmParamsError) {
        throw new UnprocessableEntityException(error.message);
      }
      throw error;
    }
  }
}
