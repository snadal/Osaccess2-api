import {
  Injectable,
  NotFoundException,
  NotImplementedException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  CardUpsmParamsError,
  generateCardUpsmParams,
  GenerateCardUpsmParamsOutput,
} from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { GetCardOsAccessCardUpsmParamsDto } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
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
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getCardOsAccessCardUpsmParamsDto: GetCardOsAccessCardUpsmParamsDto,
  ): Promise<GenerateCardUpsmParamsOutput> {
    try {
      const {
        lockSlotIds,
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
      if (lockSlotIds.length > 40) {
        throw new NotFoundException(
          'Too many lockSlotIds provided. Maximum 40 lockSlots allowed per request.',
        );
      }

      const invalidIds = lockSlotIds.filter(
        id => !Number.isInteger(id) || id <= 0,
      );
      if (invalidIds.length > 0) {
        throw new NotFoundException(
          `Invalid lockSlotIds: [${invalidIds.join(', ')}]. All IDs must be positive integers.`,
        );
      }

      // Get tenant from request
      const tenant = this.requestContext.tenant;
      if (!tenant) {
        throw new NotFoundException('Tenant not found on request.');
      }

      const lockSlots: LockSlot[] = [];
      for (const lockSlotId of lockSlotIds) {
        const lockSlotResponse = await this.getLockSlotUseCase.execute({
          id: lockSlotId,
          includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
          includeNestedParents: true,
        });
        lockSlots.push(lockSlotResponse.data);
      }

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

      // Delegate pure computation to library
      return generateCardUpsmParams({
        lockSlots,
        tenant,
        cardEncoderSectors: activeSettings.cardEncoderSectors,
        validFrom,
        validTo,
        allowLockOut,
      });
    } catch (error) {
      this.logger.error('Error generating CardUpsm params', error);
      if (error instanceof CardUpsmParamsError) {
        throw new UnprocessableEntityException(error.message);
      }
      throw error;
    }
  }
}
