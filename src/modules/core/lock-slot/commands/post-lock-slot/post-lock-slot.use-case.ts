import {
  Injectable,
  ConflictException,
  Scope,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';
import { PostLockSlotDto } from './post-lock-slot.dto';
import { LockSlot } from '../../entities/lock-slot.entity';
import { GetLockSlotUseCase } from '../../queries/get-lock-slot/get-lock-slot.use-case';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { GetSubSpaceUseCase } from 'src/modules/core/sub-space/queries/get-sub-space/get-sub-space.use-case';
import { SUB_SPACE_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class PostLockSlotUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly getSubSpaceUseCase: GetSubSpaceUseCase,
  ) {}

  async execute(postLockSlotDto: PostLockSlotDto): Promise<any> {
    try {
      //console.log('PostLockSlotUseCase with postLockSlotDto:', postLockSlotDto);

      // Descructure DTO fields.
      const { name, subSpaceId, ...rest } = postLockSlotDto;

      // Validate the required fields.
      if (!subSpaceId) {
        throw new NotFoundException(
          'Missing required fields. Please provide spaceId.',
        );
      }

      if (name) {
        // Check if the requested LockSlot conflicts with existing LockSlots.
        let existingLockSlot: LockSlot | null = null;

        // Check if a LockSlot with the same name already exists.
        try {
          existingLockSlot = await this.getLockSlotUseCase.execute({
            name,
          });
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            throw error;
          }
        }

        if (existingLockSlot) {
          throw new ConflictException(
            `LockSlot with name ${name} already exists.`,
          );
        }
      }

      // Get Building and Floor Blocks.
      let subSpace: SubSpace = null;

      // Get Building Block.
      try {
        subSpace = await this.getSubSpaceUseCase.execute({
          id: subSpaceId,
          include: [
            SUB_SPACE_ENTITY_INCLUDE_ENUM.SPACE,
            SUB_SPACE_ENTITY_INCLUDE_ENUM.LOCK_SLOTS,
          ],
        });
      } catch (error) {
        throw new NotFoundException(
          `SubSpace with id ${subSpaceId} not found.`,
        );
      }

      // Check if the building and floor blocks have been found.
      if (!subSpace) {
        throw new NotFoundException('Space are required to create a LockSlot.');
      }

      let lockSlotIncrement = 1;

      // Check if the LockSlot name is not provided.
      if (subSpace.lockSlots && subSpace.lockSlots.length > 0) {
        // Obtener el ultimo incremento de LockSlot.
        lockSlotIncrement = subSpace.lockSlots.length + 1;
      }

      if (!name) {
        postLockSlotDto.name = `${subSpace.space.type} ${subSpace.space.name} ${subSpace.name} - ${lockSlotIncrement}`;
      }

      // Retrieve the LockSlot repository dynamically.
      const LockSlotRepository: Repository<LockSlot> =
        await this.tenantRepositoryService.getRepository(LockSlot);

      // Create the new LockSlot.
      const createdLockSlot = LockSlotRepository.create(postLockSlotDto);

      // Set the Building and Floor Blocks to LockSlot.
      createdLockSlot.subSpace = subSpace;

      // Save the LockSlot.
      const savedLockSlot = await LockSlotRepository.save(createdLockSlot);

      // Return the saved LockSlot.
      return savedLockSlot;
    } catch (error) {
      throw error;
    }
  }
}
