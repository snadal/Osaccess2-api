import { Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { PostLockSlotActivityDto } from './post-lock-slot-activity.dto';
import { LockSlotActivity } from '../../entities/lock-slot-activity.entity';
import {
  LOCK_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { GetLockUseCase } from 'src/modules/core/lock/queries/get-lock/get-lock.use-case';
import { Lock } from 'src/modules/core/lock/entities/lock.entity';
import { Key } from 'src/modules/core/key/entities/key.entity';
import { GetKeyUseCase } from 'src/modules/core/key/queries/get-key/get-key.use-case';
import { LOCK_ACTIVITY_TYPE } from 'src/lib/constants/lock-activity-type.constant';

@Injectable({ scope: Scope.REQUEST })
export class PostLockSlotActivityUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getLockUseCase: GetLockUseCase,
    private readonly getKeyUseCase: GetKeyUseCase,
  ) {}

  async execute(
    postLockSlotActivityDto: PostLockSlotActivityDto,
  ): Promise<any> {
    try {
      /* console.log(
        'PostLockSlotActivityUseCase with postLockSlotActivityDto:',
        postLockSlotActivityDto,
      ); */

      // Descructure DTO fields.
      /* const {  ...rest } =
        postLockSlotActivityDto;

      // Validate the required fields.
      if (! || ! || !) {
        throw new NotFoundException(
          'Missing required fields. Please provide all required fields.',
        );
      } */

      let lockSlotActivityType = null;
      let lockSlotActivitykeyType = null;

      switch (postLockSlotActivityDto.recordType) {
        case 4:
          lockSlotActivityType = LOCK_ACTIVITY_TYPE[4];
          lockSlotActivitykeyType = METHOD_ENTITY_TYPE_ENUM.PASSCODE;
          break;

        case 7:
          lockSlotActivityType = LOCK_ACTIVITY_TYPE[7];
          lockSlotActivitykeyType = METHOD_ENTITY_TYPE_ENUM.UID_CARD;
          break;

        default:
          break;
      }

      // Get LockSlot by Lock, Lock by externalId.
      let lock: Lock | null = null;

      try {
        lock = await this.getLockUseCase.execute({
          externalId: postLockSlotActivityDto.lockId,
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
          type: lockSlotActivitykeyType,
          value: postLockSlotActivityDto.keyboardPwd,
        });
      } catch (error) {
        //console.log(error);
        // Nothing.
      }

      if (!key) {
        //throw new NotFoundException('Key not founded.');
      }

      // Retrieve the LockSlotActivity repository dynamically.
      const lockSlotActivityRepository: Repository<LockSlotActivity> =
        await this.tenantRepositoryService.getRepository(LockSlotActivity);

      // Create the new LockSlotActivity.
      const createdLockSlotActivity = lockSlotActivityRepository.create(
        postLockSlotActivityDto,
      );

      createdLockSlotActivity.externalId = [
        postLockSlotActivityDto.lockId,
        new Date(postLockSlotActivityDto.lockDate).getTime(), // Save in Timestamp.
        postLockSlotActivityDto.recordType,
      ].join(':');
      createdLockSlotActivity.lockExternalId = postLockSlotActivityDto.lockId;
      createdLockSlotActivity.type = lockSlotActivityType;
      createdLockSlotActivity.isSuccess = postLockSlotActivityDto.success === 1;
      createdLockSlotActivity.keyType = lockSlotActivitykeyType;
      createdLockSlotActivity.keyValue = postLockSlotActivityDto.keyboardPwd;
      createdLockSlotActivity.raw = postLockSlotActivityDto;

      createdLockSlotActivity.lockSlot = lock.lockSlot;
      createdLockSlotActivity.key = key;

      // Save the LockSlotActivity.
      const savedLockSlotActivity = await lockSlotActivityRepository.save(
        createdLockSlotActivity,
      );

      // Return the saved LockSlotActivity.
      return savedLockSlotActivity;
    } catch (error) {
      throw error;
    }
  }
}
