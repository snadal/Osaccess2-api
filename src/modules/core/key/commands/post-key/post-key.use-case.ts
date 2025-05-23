import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { PostKeyDto } from './post-key.dto';
import { DeepPartial, Repository } from 'typeorm';
import { Key } from '../../entities/key.entity';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { GetMethodUseCase } from 'src/modules/core/method/queries/get-method/get-method.use-case';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot/get-lock-slot.use-case';
import { Method } from 'src/modules/core/method/entities/method.entity';
import { PostOmnilockPasswordUseCase } from 'src/modules/services/omnilock/password/commands/post-omnilock-password/post-omnilock-password.use-case';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class PostKeyUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly postOmnilockPasswordUseCase: PostOmnilockPasswordUseCase,
  ) {}

  async execute(postKeyDto: PostKeyDto): Promise<any> {
    try {
      // DTO VALIDATION.

      //console.Key('PostKeyUseCase with postKeyDto: ', postKeyDto);

      // Descructure DTO fields.
      const { methodId, lockSlotId, ...rest } = postKeyDto;

      // Validate the required fields.
      if (!methodId || !lockSlotId) {
        throw new BadRequestException(
          'Missing required fields. Please provide required fields.',
        );
      }

      // METOHD AND LOCK SLOT VALIDATION.

      let method: Method = null;
      let lockSlot: LockSlot = null;

      try {
        method = await this.getMethodUseCase.execute({ id: methodId });
      } catch (error) {
        throw new BadRequestException('Invalid methodId.');
      }

      if (!method) {
        throw new BadRequestException('Invalid methodId.');
      }

      try {
        lockSlot = await this.getLockSlotUseCase.execute({
          id: lockSlotId,
          include: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
        });
      } catch (error) {
        throw new BadRequestException('Invalid lockSlotId.');
      }

      if (!lockSlot) {
        throw new BadRequestException('Invalid lockSlotId.');
      }

      // REPOSITORY.

      // Retrieve the Method Task repository dynamically.
      const keyRepository: Repository<Key> =
        await this.tenantRepositoryService.getRepository(Key);

      // Create a new Key.
      const key = keyRepository.create(postKeyDto as DeepPartial<Key>);

      // Assign the method and lock slot.
      key.method = method;
      key.lockSlot = lockSlot;
      key.type = method.type;
      key.validFrom = method.validFrom;
      key.validTo = method.validTo;
      key.attempts = 1;

      // Save the Key.
      let savedKey = await keyRepository.save(key);

      // SEND TO OMNILOCK.

      // Here need a Switch Statement for method or methods.

      // Send Key to Omnilock. - HARD PASSCODE. In future change to Passcode Method Module.
      const passcode = Math.floor(1000 + Math.random() * 9000).toString();
      try {
        console.log('PASSCODE');
        // Call passcode!!!
        const omnilockResult = await this.postOmnilockPasswordUseCase.execute({
          ID: lockSlot.lock.externalId.toString(),
          startDate: method.validFrom,
          endDate: method.validTo,
          password: passcode,
        });
        //console.log('omnilockResult', omnilockResult);

        // Add passcode to a result.
        omnilockResult.passcode = passcode;

        // Add result to a Key.
        if (savedKey.type == METHOD_ENTITY_TYPE_ENUM.PASSCODE) {
          savedKey.value = omnilockResult.passcode;
        }

        savedKey.isOperative = true;
        savedKey.raw = omnilockResult;
        savedKey = await keyRepository.save(savedKey);

        // Send Email. - HARD EMAIL. In future change to Email Template Module. Need Email or some User data.
      } catch (error) {
        //console.log('PostKeyUseCase send key result failed.', error);
        savedKey.error = error.message;
        savedKey.raw = error;
        savedKey = await keyRepository.save(savedKey);
      }

      // Return the result.
      return savedKey;
    } catch (error) {
      throw error;
    }
  }
}
