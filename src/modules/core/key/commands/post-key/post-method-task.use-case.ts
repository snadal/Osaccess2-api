import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { PostKeyDto } from './post-key.dto';
import { DeepPartial, Repository } from 'typeorm';
import { Key } from '../../entities/key.entity';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';
import { GetMethodUseCase } from 'src/modules/core/method/queries/get-method/get-method.use-case';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot/get-lock-slot.use-case';
import { Method } from 'src/modules/core/method/entities/method.entity';

@Injectable({ scope: Scope.REQUEST })
export class PostKeyUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
  ) {}

  async execute(postKeyDto: PostKeyDto): Promise<any> {
    try {
      // DTO VALIDATION.

      //console.Key('PostKeyUseCase with postKeyDto: ', postKeyDto);

      // Descructure DTO fields.
      const { methodId, lockSlotId, command, ...rest } = postKeyDto;

      // Validate the required fields.
      if (!methodId || !lockSlotId || !command) {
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
        lockSlot = await this.getLockSlotUseCase.execute({ id: lockSlotId });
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

      // Create a new Method Task.
      const key = keyRepository.create(postKeyDto as DeepPartial<Key>);

      // Assign the method and lock slot.
      key.method = method;
      key.lockSlot = lockSlot;
      key.type = method.type;
      key.startAt = method.startAt;
      key.endAt = method.endAt;

      // Save the Method Task.
      const result = await keyRepository.save(key);

      // Return the result.
      return result;
    } catch (error) {
      throw error;
    }
  }
}
