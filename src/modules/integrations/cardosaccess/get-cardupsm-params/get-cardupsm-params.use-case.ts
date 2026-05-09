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
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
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
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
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

      // Get lockSlots
      const lockSlotResponse = await this.listLockSlotsUseCase.execute({
        ids: lockSlotIds,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });

      if (!lockSlotResponse) {
        throw new NotFoundException(
          'Invalid response from listLockSlotsUseCase.',
        );
      }

      const lockSlots = lockSlotResponse.data || [];
      if (lockSlots.length === 0) {
        throw new NotFoundException(
          'No lock slots found for the provided parameters',
        );
      }

      const foundIds = lockSlots.map(ls => ls.id);
      const missingIds = lockSlotIds.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `LockSlots with ID(s) [${missingIds.join(', ')}] not found.`,
        );
      }

      const invalidLocks = lockSlots.filter(ls => ls.lock === null);
      if (!skipWarning && invalidLocks.length > 0) {
        const invalidLockSlotIds = invalidLocks.map(ls => ls.id);
        throw new NotFoundException(
          `LockSlots with ID(s) [${invalidLockSlotIds.join(', ')}] have invalid Locks.`,
        );
      }

      // Delegate pure computation to library
      return generateCardUpsmParams({
        lockSlots,
        tenant,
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
