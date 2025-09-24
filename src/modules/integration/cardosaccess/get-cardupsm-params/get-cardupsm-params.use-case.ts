import {
  Inject,
  Injectable,
  Scope,
  NotFoundException,
  NotImplementedException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GetLockSlotListUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot-list/get-lock-slot-list.use-case';
import { Tenant } from 'src/modules/core/tenant/entities/tenant.entity';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.utils';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetCardOsAccessCardUpsmParamsDto } from './get-cardupsm-params.dto';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { OmnitecEncryptor } from 'src/lib/omnitec/cryptography/omnitec-encryptor';

/**
 * Use case steps:
 * 1. Extract and validate DTO data
 * 2. Get tenant from request
 * 3. Get lockSlots by provided IDs
 * 4. Generate hotel information from tenant
 * 5. Build and return JSON response structure
 */

@Injectable({ scope: Scope.REQUEST })
export class GetCardOsAccessCardUpsmParamsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getLockSlotListUseCase: GetLockSlotListUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(
    getCardOsAccessCardUpsmParamsDto: GetCardOsAccessCardUpsmParamsDto,
  ) {
    try {
      // EXTRACT AND VALIDATE DTO DATA
      const {
        lockSlotIds,
        validFrom,
        validTo,
        allowLockOut,
        skipWarning = false,
      } = getCardOsAccessCardUpsmParamsDto;

      // VALIDATE RECEIVED DATA
      if (!validFrom || !validTo) {
        throw new NotFoundException(`validFrom and validTo are required.`);
      }

      if (validFrom >= validTo) {
        throw new NotFoundException(`validFrom must be less than validTo.`);
      }

      if (allowLockOut === undefined || allowLockOut === null) {
        throw new NotFoundException(`allowLockOut is required.`);
      }

      if (allowLockOut !== true && allowLockOut !== false) {
        throw new NotFoundException(
          `allowLockOut must be true or false, not 1 or 0.`,
        );
      }

      // CONVERT BOOLEAN ALLOWLOCKOUT TO NUMBER (1 = TRUE, 0 = FALSE)
      const allowLockOutNumber = allowLockOut ? 1 : 0;

      // GET TENANT FROM REQUEST
      const tenant: Tenant = (this.request as any).tenant;

      if (!tenant) {
        throw new NotFoundException(`Tenant not found on request.`);
      }

      const hotelData = tenant.omnilockHotelData;

      if (!hotelData) {
        throw new NotFoundException(
          `omnilockHotelData is not defined in tenant.`,
        );
      }

      // GET LOCKSLOTS BY PROVIDED IDS
      let lockSlots: LockSlot[] = [];

      if (lockSlotIds && lockSlotIds.length > 0) {
        // GET LOCKSLOTS BY SPECIFIC IDS
        const lockSlotResponse = await this.getLockSlotListUseCase.execute({
          ids: lockSlotIds,
          include: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
        });
        lockSlots = lockSlotResponse.data || [];
      } else {
        throw new NotImplementedException(
          'No lock slots provided, assuming zone/floor approach - not implemented',
        );
      }

      const invalidLocks = lockSlots.filter(lockSlot => lockSlot.lock == null);
      const invalidLockSlotIds = invalidLocks.map(lockSlot => lockSlot.id);

      // APPLY SKIPWARNING IF ENABLED
      if (skipWarning === false && invalidLocks?.length > 0) {
        throw new NotFoundException(
          `LockSlots with ID(s) [${invalidLockSlotIds.join(', ')}] have invalid Locks.`,
        );
      }

      if (!lockSlots || lockSlots.length === 0) {
        throw new NotFoundException(
          'No lock slots found for the provided parameters',
        );
      }

      // GENERATE HOTEL INFORMATION FROM TENANT
      let hotelInfo: string;
      let icKey: string;

      try {
        // VALIDATE THAT OMNILOCKHOTELDATA EXISTS BEFORE USING IT
        if (!tenant.omnilockHotelData) {
          throw new Error('omnilockHotelData is not defined in tenant');
        }

        const hotel = ScienerTTLockHotel;
        hotel.newInstanceByHotelData(hotelData);

        hotelInfo = hotel.getHotelInfoFromHotelData(tenant.omnilockHotelData);
        icKey = hotel.getIcKeyFromHotelData(tenant.omnilockHotelData);

        if (!hotelInfo || !icKey || !hotel) {
          throw new NotFoundException(`Could not obtain hotel information.`);
        }

        // ICKEY GOES ENCRYPTED
        icKey = OmnitecEncryptor.encrypt(icKey);
      } catch (error) {
        throw new NotFoundException(
          `Could not obtain cardosaccess configuration.`,
        );
      }

      // BUILD JSON RESPONSE STRUCTURE WITH VALIDATED DATA
      const response = {
        useACR: '1',
        cHotel: null,
        hotelInfo: hotelInfo,
        upkeySectors: '0111111111111111',
        icKey: icKey,
        signature: OmnitecEncryptor.encrypt(
          '1' + hotelInfo + '0111111111111111' + icKey,
        ),
        upkeyList: this.buildUpkeyList(
          lockSlots,
          hotelInfo,
          validTo,
          allowLockOutNumber,
        ),
      };

      return response;
    } catch (error) {
      this.logger.error('Error generating CardUpsm params', error);
      throw error;
    }
  }

  private buildUpkeyList(
    lockSlots: LockSlot[],
    hotelInfo: string,
    validTo: Date,
    allowLockOut: number,
  ): any[] {
    // Validar para todos los lockSlots que el buildNo y el floorNo sean numeros
    const invalidLockSlots = lockSlots.filter(
      lockSlot =>
        lockSlot.lock?.externalId === null ||
        lockSlot.lock?.buildNo === null ||
        lockSlot.lock?.floorNo === null ||
        isNaN(Number(lockSlot.lock?.buildNo)) ||
        isNaN(Number(lockSlot.lock?.floorNo)),
    );
    if (invalidLockSlots.length > 0) {
      throw new NotFoundException(
        `LockSlots with ID(s) [${invalidLockSlots.map(lockSlot => lockSlot.id).join(', ')}] have valid ExternalId but invalid buildNo or floorNo.`,
      );
    }

    // Validar para todos los lockSlots exista un macAddress valido
    const invalidLockSlotsMac = lockSlots.filter(
      lockSlot =>
        lockSlot.lock?.externalId === null ||
        lockSlot.lock?.macAddress === null ||
        lockSlot.lock?.macAddress === '',
    );
    if (invalidLockSlotsMac.length > 0) {
      throw new NotFoundException(
        `LockSlots with ID(s) [${invalidLockSlotsMac.map(lockSlot => lockSlot.id).join(', ')}] have valid ExternalId but invalid macAddress.`,
      );
    }

    // Validar para todos los lockSlots que el timezoneOffset sea un numero valido
    const invalidLockSlotsTimezone = lockSlots.filter(
      lockSlot =>
        lockSlot.lock?.externalId === null ||
        lockSlot.lock?.timezoneOffset === null ||
        lockSlot.lock?.timezoneOffset === undefined ||
        isNaN(Number(lockSlot.lock?.timezoneOffset)),
    );
    if (invalidLockSlotsTimezone.length > 0) {
      throw new NotFoundException(
        `LockSlots with ID(s) [${invalidLockSlotsTimezone.map(lockSlot => lockSlot.id).join(', ')}] have valid ExternalId but invalid timezoneOffset.`,
      );
    }

    const upkeyList = [
      {
        upkeySectors: '0111111111111111',
        signature: OmnitecEncryptor.encrypt('0111111111111111'),
        list: lockSlots
          .filter(lockSlot => lockSlot.lock !== null)
          .map(lockSlot => ({
            hotelInfo: hotelInfo,
            buildNo: lockSlot.lock?.buildNo,
            floorNo: lockSlot.lock?.floorNo,
            mac: lockSlot.lock?.macAddress,
            endDate: new Date(validTo).getTime(),
            allowLockOut: allowLockOut,
            timezoneRawOffset: lockSlot.lock?.timezoneOffset,
            signature: OmnitecEncryptor.encrypt(
              hotelInfo +
                lockSlot.lock?.buildNo +
                lockSlot.lock?.floorNo +
                lockSlot.lock?.macAddress +
                new Date(validTo).getTime() +
                allowLockOut.toString() +
                lockSlot.lock?.timezoneOffset,
            ),
          })),
      },
    ];

    return upkeyList;
  }
}
