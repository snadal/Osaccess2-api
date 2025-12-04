import {
  Inject,
  Injectable,
  NotFoundException,
  NotImplementedException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { OmnitecEncryptor } from 'src/lib/omnitec/cryptography/omnitec-encryptor';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.utils';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { Tenant } from 'src/modules/core/tenant/entities/tenant.entity';
import { GetCardOsAccessCardUpsmParamsDto } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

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
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getCardOsAccessCardUpsmParamsDto: GetCardOsAccessCardUpsmParamsDto,
  ): Promise<any> {
    try {
      // Extract and validate DTO data
      const {
        lockSlotIds,
        validFrom,
        validTo,
        allowLockOut,
        skipWarning = false,
      } = getCardOsAccessCardUpsmParamsDto;

      // Input validations
      this.validateInputData(validFrom, validTo, allowLockOut);

      // Get tenant from request
      const tenant = this.getTenantFromRequest();

      // Get lockSlots
      const lockSlots = await this.getLockSlots(lockSlotIds, skipWarning);

      // Generate hotel information
      const { hotelInfo, icKey } = this.generateHotelInfo(tenant);

      // Get card encoder sectors
      const cardEncoderSectors = tenant.cardEncoderSectors;

      // Build upkey list
      const upkeyList = this.buildUpkeyList(
        lockSlots,
        hotelInfo,
        validTo,
        allowLockOut ? 1 : 0,
        cardEncoderSectors,
      );

      // Build final response
      const responseSignature = '1' + hotelInfo + cardEncoderSectors + icKey;

      // Validate that response signature is not empty
      if (!responseSignature || responseSignature.trim() === '') {
        throw new NotFoundException('Empty response signature data.');
      }

      let encryptedResponseSignature: string;
      try {
        encryptedResponseSignature =
          OmnitecEncryptor.encrypt(responseSignature);
        if (
          !encryptedResponseSignature ||
          typeof encryptedResponseSignature !== 'string'
        ) {
          throw new Error('Response signature encryption failed');
        }
      } catch {
        throw new NotFoundException('Failed to encrypt response signature.');
      }

      const response = {
        useACR: '1',
        cHotel: null,
        hotelInfo,
        upkeySectors: cardEncoderSectors,
        icKey,
        signature: encryptedResponseSignature,
        upkeyList,
      };

      // Validate that final response is valid
      if (
        !response.upkeyList ||
        !Array.isArray(response.upkeyList) ||
        response.upkeyList.length === 0
      ) {
        throw new NotFoundException('Invalid upkeyList in response.');
      }

      if (!response.signature || typeof response.signature !== 'string') {
        throw new NotFoundException('Invalid signature in response.');
      }

      return response;
    } catch (error) {
      this.logger.error('Error generating CardUpsm params', error);
      throw error;
    }
  }

  private validateInputData(
    validFrom: Date,
    validTo: Date,
    allowLockOut: boolean,
  ): void {
    // Validate that dates are valid Date objects
    if (!validFrom || !validTo) {
      throw new NotFoundException('validFrom and validTo are required.');
    }
    if (!(validFrom instanceof Date) || !(validTo instanceof Date)) {
      throw new NotFoundException(
        'validFrom and validTo must be valid Date objects.',
      );
    }

    // Validate that dates are not invalid (NaN)
    if (isNaN(validFrom.getTime()) || isNaN(validTo.getTime())) {
      throw new NotFoundException('validFrom and validTo must be valid dates.');
    }

    // Validate that validFrom is less than validTo
    if (validFrom >= validTo) {
      throw new NotFoundException('validFrom must be less than validTo.');
    }

    // Validate that validTo is not in the past
    const now = new Date();
    if (validTo < now) {
      throw new NotFoundException('validTo cannot be in the past.');
    }

    // Validate allowLockOut
    if (allowLockOut === undefined || allowLockOut === null) {
      throw new NotFoundException('allowLockOut is required.');
    }
    if (allowLockOut !== true && allowLockOut !== false) {
      throw new NotFoundException(
        'allowLockOut must be true or false, not 1 or 0.',
      );
    }
  }

  private getTenantFromRequest(): Tenant {
    const tenant: Tenant = (this.request as any).tenant;
    if (!tenant) {
      throw new NotFoundException('Tenant not found on request.');
    }
    if (!tenant.omnilockHotelData) {
      throw new NotFoundException(
        'omnilockHotelData is not defined in tenant.',
      );
    }

    // Validate that cardEncoderSectors is defined
    if (!tenant.cardEncoderSectors) {
      throw new NotFoundException(
        'cardEncoderSectors is not defined in tenant.',
      );
    }

    // Validate that cardEncoderSectors is a valid string
    if (
      typeof tenant.cardEncoderSectors !== 'string' ||
      tenant.cardEncoderSectors.trim() === ''
    ) {
      throw new NotFoundException(
        'cardEncoderSectors must be a non-empty string.',
      );
    }

    return tenant;
  }

  private async getLockSlots(
    lockSlotIds: number[],
    skipWarning: boolean,
  ): Promise<LockSlot[]> {
    // Validate that lockSlotIds is a valid array
    if (!Array.isArray(lockSlotIds)) {
      throw new NotFoundException('lockSlotIds must be an array.');
    }
    if (lockSlotIds.length === 0) {
      throw new NotImplementedException(
        'No lock slots provided, assuming zone/floor approach - not implemented',
      );
    }

    // Validate that all IDs are valid numbers
    const invalidIds = lockSlotIds.filter(
      id => !Number.isInteger(id) || id <= 0,
    );
    if (invalidIds.length > 0) {
      throw new NotFoundException(
        `Invalid lockSlotIds: [${invalidIds.join(', ')}]. All IDs must be positive integers.`,
      );
    }

    // Validate ID limit to prevent very large queries
    // NOTE: In furure blacklist and upkeyList will be limited to 40 IDs at total.
    if (lockSlotIds.length > 40) {
      throw new NotFoundException(
        'Too many lockSlotIds provided. Maximum 40 lockSlots allowed per request.',
      );
    }

    const lockSlotResponse = await this.listLockSlotsUseCase.execute({
      ids: lockSlotIds,
      includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
    });

    // Validate that response is valid
    if (!lockSlotResponse) {
      throw new NotFoundException(
        'Invalid response from getLockSlotListUseCase.',
      );
    }

    const lockSlots = lockSlotResponse.data || [];
    if (lockSlots.length === 0) {
      throw new NotFoundException(
        'No lock slots found for the provided parameters',
      );
    }

    // Validate that all requested IDs were found
    const foundIds = lockSlots.map(lockSlot => lockSlot.id);
    const missingIds = lockSlotIds.filter(id => !foundIds.includes(id));
    if (missingIds.length > 0) {
      throw new NotFoundException(
        `LockSlots with ID(s) [${missingIds.join(', ')}] not found.`,
      );
    }

    // Validate invalid locks
    const invalidLocks = lockSlots.filter(lockSlot => lockSlot.lock === null);
    if (!skipWarning && invalidLocks.length > 0) {
      const invalidLockSlotIds = invalidLocks.map(lockSlot => lockSlot.id);
      throw new NotFoundException(
        `LockSlots with ID(s) [${invalidLockSlotIds.join(', ')}] have invalid Locks.`,
      );
    }

    return lockSlots;
  }

  private generateHotelInfo(tenant: Tenant): {
    hotelInfo: string;
    icKey: string;
  } {
    try {
      // Validate that omnilockHotelData exists
      if (!tenant.omnilockHotelData) {
        throw new NotFoundException(
          'omnilockHotelData is required but not found in tenant.',
        );
      }

      // Parse omnilockHotelData if it's a string (JSON)
      let hotelData: any;
      if (typeof tenant.omnilockHotelData === 'string') {
        try {
          hotelData = JSON.parse(tenant.omnilockHotelData);
        } catch {
          throw new NotFoundException(
            'omnilockHotelData is not a valid JSON string.',
          );
        }
      } else if (typeof tenant.omnilockHotelData === 'object') {
        hotelData = tenant.omnilockHotelData;
      } else {
        throw new NotFoundException(
          'omnilockHotelData must be a valid object or JSON string.',
        );
      }

      const hotel = ScienerTTLockHotel;
      hotel.newInstanceByHotelData(hotelData);

      const hotelInfo = hotel.getHotelInfoFromHotelData(hotelData);
      const icKey = hotel.getIcKeyFromHotelData(tenant.omnilockHotelData);

      // Validate that hotelInfo is a valid string
      if (
        !hotelInfo ||
        typeof hotelInfo !== 'string' ||
        hotelInfo.trim() === ''
      ) {
        throw new NotFoundException(
          'Could not obtain valid hotel information.',
        );
      }

      // Validate that icKey is a valid string
      if (!icKey || typeof icKey !== 'string' || icKey.trim() === '') {
        throw new NotFoundException('Could not obtain valid icKey.');
      }

      // Validate that encryptor works correctly
      let encryptedIcKey: string;
      try {
        encryptedIcKey = OmnitecEncryptor.encrypt(icKey);
        if (!encryptedIcKey || typeof encryptedIcKey !== 'string') {
          throw new Error('Encryption failed or returned invalid result');
        }
      } catch {
        throw new NotFoundException('Failed to encrypt icKey.');
      }

      return {
        hotelInfo: hotelInfo.trim(),
        icKey: encryptedIcKey,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new NotFoundException(
        'Could not obtain cardosaccess configuration.',
      );
    }
  }

  private buildUpkeyList(
    lockSlots: LockSlot[],
    hotelInfo: string,
    validTo: Date,
    allowLockOut: number,
    cardEncoderSectors: string,
  ): any[] {
    // Validate input parameters
    if (!Array.isArray(lockSlots) || lockSlots.length === 0) {
      throw new NotFoundException('lockSlots must be a non-empty array.');
    }

    if (!hotelInfo || typeof hotelInfo !== 'string') {
      throw new NotFoundException('hotelInfo must be a valid string.');
    }
    if (!(validTo instanceof Date) || isNaN(validTo.getTime())) {
      throw new NotFoundException('validTo must be a valid Date.');
    }
    if (
      !Number.isInteger(allowLockOut) ||
      (allowLockOut !== 0 && allowLockOut !== 1)
    ) {
      throw new NotFoundException('allowLockOut must be 0 or 1.');
    }

    if (!cardEncoderSectors || typeof cardEncoderSectors !== 'string') {
      throw new NotFoundException('cardEncoderSectors must be a valid string.');
    }

    // Validate lockSlots with invalid data
    this.validateLockSlotsData(lockSlots);

    const validLockSlots = lockSlots.filter(lockSlot => lockSlot.lock !== null);
    if (validLockSlots.length === 0) {
      throw new NotFoundException('No valid lockSlots found after validation.');
    }

    const validToTimestamp = new Date(validTo).getTime();

    // Validate that timestamp is valid
    if (isNaN(validToTimestamp) || validToTimestamp <= 0) {
      throw new NotFoundException('Invalid validTo timestamp.');
    }

    try {
      // Validate that encryption works
      const defaultSignature = OmnitecEncryptor.encrypt('0111111111111111');
      if (!defaultSignature || typeof defaultSignature !== 'string') {
        throw new Error('Default signature encryption failed');
      }

      const upkeyList = [
        {
          upkeySectors: cardEncoderSectors,
          signature: defaultSignature,
          list: validLockSlots.map(lockSlot => {
            const lock = lockSlot.lock;

            // Validate that all required fields are present
            if (
              !lock.buildNo ||
              !lock.floorNo ||
              !lock.macAddress ||
              lock.timezoneOffset === null ||
              lock.timezoneOffset === undefined
            ) {
              throw new NotFoundException(
                `LockSlot ${lockSlot.id} has missing required lock data.`,
              );
            }

            const signatureData =
              hotelInfo +
              lock.buildNo +
              lock.floorNo +
              lock.macAddress +
              validToTimestamp +
              allowLockOut.toString() +
              lock.timezoneOffset;

            // Validate that signatureData is not empty
            if (!signatureData || signatureData.trim() === '') {
              throw new NotFoundException(
                `Empty signature data for LockSlot ${lockSlot.id}.`,
              );
            }

            let encryptedSignature: string;
            try {
              encryptedSignature = OmnitecEncryptor.encrypt(signatureData);
              if (
                !encryptedSignature ||
                typeof encryptedSignature !== 'string'
              ) {
                throw new Error('Signature encryption failed');
              }
            } catch {
              throw new NotFoundException(
                `Failed to encrypt signature for LockSlot ${lockSlot.id}.`,
              );
            }

            return {
              hotelInfo,
              buildNo: lock.buildNo,
              floorNo: lock.floorNo,
              mac: lock.macAddress,
              endDate: validToTimestamp,
              allowLockOut,
              timezoneRawOffset: lock.timezoneOffset,
              signature: encryptedSignature,
            };
          }),
        },
      ];

      return upkeyList;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new NotFoundException('Failed to build upkey list.');
    }
  }

  private validateLockSlotsData(lockSlots: LockSlot[]): void {
    // Validate that all lockSlots have an associated Lock
    const lockSlotsWithoutLock = lockSlots.filter(
      lockSlot => !lockSlot.lock || lockSlot.lock === null,
    );
    if (lockSlotsWithoutLock.length > 0) {
      const ids = lockSlotsWithoutLock.map(lockSlot => lockSlot.id).join(', ');
      throw new NotFoundException(
        `LockSlots with ID(s) [${ids}] have invalid or missing Lock associated.`,
      );
    }

    // Validate externalId
    const invalidExternalId = lockSlots.filter(
      lockSlot =>
        !lockSlot.lock?.externalId || lockSlot.lock?.externalId === null,
    );
    if (invalidExternalId.length > 0) {
      const ids = invalidExternalId.map(lockSlot => lockSlot.id).join(', ');
      throw new NotFoundException(
        `LockSlots with ID(s) [${ids}] have Lock associated but invalid or missing ExternalId.`,
      );
    }

    // Validate buildNo and floorNo
    const invalidBuildFloor = lockSlots.filter(
      lockSlot =>
        lockSlot.lock?.buildNo === null ||
        lockSlot.lock?.buildNo === undefined ||
        lockSlot.lock?.floorNo === null ||
        lockSlot.lock?.floorNo === undefined ||
        isNaN(Number(lockSlot.lock?.buildNo)) ||
        isNaN(Number(lockSlot.lock?.floorNo)),
    );
    if (invalidBuildFloor.length > 0) {
      const ids = invalidBuildFloor.map(lockSlot => lockSlot.id).join(', ');
      throw new NotFoundException(
        `LockSlots with ID(s) [${ids}] have valid ExternalId but invalid buildNo or floorNo.`,
      );
    }

    // Validate macAddress
    const invalidMac = lockSlots.filter(lockSlot => !lockSlot.lock?.macAddress);
    if (invalidMac.length > 0) {
      const ids = invalidMac.map(lockSlot => lockSlot.id).join(', ');
      throw new NotFoundException(
        `LockSlots with ID(s) [${ids}] have valid ExternalId but invalid macAddress.`,
      );
    }

    // Validate timezoneOffset
    const invalidTimezone = lockSlots.filter(
      lockSlot =>
        lockSlot.lock?.timezoneOffset === null ||
        lockSlot.lock?.timezoneOffset === undefined ||
        isNaN(Number(lockSlot.lock?.timezoneOffset)),
    );
    if (invalidTimezone.length > 0) {
      const ids = invalidTimezone.map(lockSlot => lockSlot.id).join(', ');
      throw new NotFoundException(
        `LockSlots with ID(s) [${ids}] have valid ExternalId but invalid timezoneOffset.`,
      );
    }
  }
}
