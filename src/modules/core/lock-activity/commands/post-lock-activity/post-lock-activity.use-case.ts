import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { PostLockActivityDto } from './post-lock-activity.dto';
import { LockActivity } from '../../entities/lock-activity.entity';
import {
  LOCK_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { GetLockUseCase } from 'src/modules/core/lock/queries/get-lock/get-lock.use-case';
import { Lock } from 'src/modules/core/lock/entities/lock.entity';
import { Key } from 'src/modules/core/key/entities/key.entity';
import { GetKeyUseCase } from 'src/modules/core/key/queries/get-key/get-key.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PostLockActivityUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getLockUseCase: GetLockUseCase,
    private readonly getKeyUseCase: GetKeyUseCase,
  ) {}

  async execute(postLockActivityDto: PostLockActivityDto): Promise<any> {
    try {
      /* console.log(
        'PostLockActivityUseCase with postLockActivityDto:',
        postLockActivityDto,
      ); */

      // Descructure DTO fields.
      /* const {  ...rest } =
        postLockActivityDto;

      // Validate the required fields.
      if (! || ! || !) {
        throw new NotFoundException(
          'Missing required fields. Please provide all required fields.',
        );
      } */

      let lockActivityType = null;
      let lockActivitykeyType = null;

      switch (postLockActivityDto.recordType) {
        case 4:
          lockActivityType = 'PASSCODE_UNLOCK';
          lockActivitykeyType = METHOD_ENTITY_TYPE_ENUM.PASSCODE;
          break;

        case 7:
          lockActivityType = 'IC_CARD_UNLOCK';
          lockActivitykeyType = METHOD_ENTITY_TYPE_ENUM.UID_CARD;
          break;

        default:
          break;
      }

      // Get LockSlot by Lock, Lock by externalId.
      let lock: Lock | null = null;

      try {
        lock = await this.getLockUseCase.execute({
          externalId: postLockActivityDto.lockId,
          include: [LOCK_ENTITY_INCLUDE_ENUM.LOCK_SLOT],
        });
      } catch (error) {
        //console.log(error);
        // Nothing.
      }

      if (!lock) {
        //throw new NotFoundException('Lock not founded.');
      }

      // Get Method by Key, Key by keyValue.
      let key: Key | null = null;

      try {
        key = await this.getKeyUseCase.execute({
          type: lockActivitykeyType,
          value: postLockActivityDto.keyboardPwd,
        });
      } catch (error) {
        //console.log(error);
        // Nothing.
      }

      if (!key) {
        //throw new NotFoundException('Key not founded.');
      }

      // Retrieve the LockActivity repository dynamically.
      const lockActivityRepository: Repository<LockActivity> =
        await this.tenantRepositoryService.getRepository(LockActivity);

      // Create the new LockActivity.
      const createdLockActivity =
        lockActivityRepository.create(postLockActivityDto);

      createdLockActivity.lockExternalId = postLockActivityDto.lockId;
      createdLockActivity.type = lockActivityType;
      createdLockActivity.isSuccess = postLockActivityDto.success === 1;
      createdLockActivity.keyType = lockActivitykeyType;
      createdLockActivity.keyValue = postLockActivityDto.keyboardPwd;
      createdLockActivity.raw = postLockActivityDto;

      createdLockActivity.lockSlot = lock.lockSlot;
      createdLockActivity.key = key;

      // Save the LockActivity.
      const savedLockActivity =
        await lockActivityRepository.save(createdLockActivity);

      // Return the saved LockActivity.
      return savedLockActivity;
    } catch (error) {
      throw error;
    }
  }
}

/**
  RegistroRAP.accesoType = {
    1: "APP_UNLOCK",
    2: "TOUCH_THE_PARKING_LOCK",
    3: "GATEWAY_UNLOCK",
    4: "PASSCODE_UNLOCK",
    5: "PARKING_LOCK_RAISE",
    6: "PARKING_LOCK_LOWER",
    7: "IC_CARD_UNLOCK",
    8: "FINGERPRINT_UNLOCK",
    9: "WRISTBAND_UNLOCK",
    10: "MECHANICAL_KEY_UNLOCK",
    11: "BLUETOOTH_LOCK",
    12: "GATEWAY_UNLOCK",
    29: "UNEXPECTED_UNLOCK",
    30: "DOOR_MAGNET_CLOSE",
    31: "DOOR_MAGNET_OPEN",
    32: "OPEN_FROM_INSIDE",
    33: "LOCK_BY_FINGERPRINT",
    34: "LOCK_BY_PASSCODE",
    35: "LOCK_BY_IC_CARD",
    36: "LOCK_BY_MECHANICAL_KEY",
    37: "REMOTE_CONTROL",
    44: "TAMPER_ALERT",
    45: "AUTO_LOCK",
    46: "UNLOCK_BY_UNLOCK_KEY",
    47: "LOCK_BY_LOCK_KEY",
    48: "USE_INVALID_PASSCODE_SEVERAL_TIMES",
    49: "HOTEL_CARD_UNLOCK",
    50: "HIGH_TEMPERATURE_UNLOCK",
    51: "IC_CARD_IN_BLACKLIST",
    59: "DOUBLE_LOCKED",
    60: "CANCEL_DOUBLE_LOCK",
    100: "OSACCESS_GATEWAY_UNLOCK",
    101: "UPKEY_GATEWAY_UNLOCK",
    104: "PASSCODE_UNLOCK",
    105: "PASSCODE_MODIFIED",
    106: "PASSCODE_REMOVED",
    107: "PASSCODE_ERROR",
    108: "ALL_PASSCODES_REMOVED",
    109: "PASSCODE_KICKED",
    110: "CANCEL_PASSCODE",
    111: "PASSCODE_EXPIRED",
    112: "PASSCODE_UNLOCK",
    113: "PASSCODE_IN_BLACKLIST",
    114: "LOCK_POWERED_ON",
    115: "MIFARE_ADDED",
    116: "ALL_MIFARES_REMOVED",
    117: "IC_CARD_UNLOCK",
    118: "MIFARE_REMOVED",
    119: "WRISTBAND_UNLOCK",
    120: "FINGERPRINT_UNLOCK",
    121: "FINGERPRINT_ADDED",
    122: "FINGERPRINT_UNLOCK_ERROR",
    123: "FINGERPRINT_REMOVED",
    124: "ALL_FINGERPRINTS_REMOVED",
    125: "MIFARE_UNLOCK_ERROR",
    126: "BLUETOOTH_LOCK",
    127: "MECHANICAL_KEY_UNLOCK",
    128: "GATEWAY_UNLOCK",
    129: "TAMPER_ALERT",
    130: "DOOR_MAGNET_CLOSE",
    131: "DOOR_MAGNET_OPEN",
    132: "OPEN_FROM_INSIDE",
    133: "LOCK_BY_FINGERPRINT",
    134: "LOCK_BY_PASSCODE",
    135: "LOCK_BY_IC_CARD",
    136: "LOCK_BY_MECHANICAL_KEY",
    137: "REMOTE_CONTROL",
    138: "PASSCODE_UNLOCK",
    139: "IC_CARD_UNLOCK",
    140: "FINGERPRINT_UNLOCK",
    141: "APP_UNLOCK",
    142: "RECEIVED_NEW_LOCAL_EMAIL",
    143: "RECEIVED_NEW_OTHER_CITIES_EMAIL",
    144: "TAMPER_ALERT",
    145: "AUTO_LOCK",
    146: "UNLOCK_BY_UNLOCK_KEY",
    147: "LOCK_BY_LOCK_KEY",
    148: "USE_INVALID_PASSCODE_SEVERAL_TIMES",
    151: "MIFARE_IN_BLACKLIST",
    159: "DOUBLE_LOCKED",
    160: "CANCEL_DOUBLE_LOCK"
  };
 */
