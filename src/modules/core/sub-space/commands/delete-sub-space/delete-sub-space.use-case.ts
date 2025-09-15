import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { DeleteSubSpaceDto } from './delete-sub-space.dto';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { SubSpace } from '../../entities/sub-space.entity';
import { SUB_SPACE_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetSubSpaceUseCase } from '../../queries/get-sub-space/get-sub-space.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class DeleteSubSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getSubSpaceUseCase: GetSubSpaceUseCase,
  ) {}

  async execute(
    deleteSubSpaceDto: DeleteSubSpaceDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id, cascade = true } = deleteSubSpaceDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(`SubSpace ID is required.`);
      }

      // REPOSITORIES

      const subSpaceRepository: Repository<SubSpace> =
        await this.repositoryService.getRepository(SubSpace);

      // VALIDATE SUB SPACE EXISTS

      const response = await this.getSubSpaceUseCase.execute({
        id,
        include: [SUB_SPACE_ENTITY_INCLUDE_ENUM.LOCK_SLOTS],
      });
      const subSpace = response.data;
      if (!subSpace) {
        throw new NotFoundException(
          `SubSpace with id ${id} not found or already deleted.`,
        );
      }

      // SOFT DELETE SUB SPACE

      subSpace.isActive = false;
      await subSpaceRepository.save(subSpace);

      // CASCADE DELETE RELATED ENTITIES

      if (cascade && subSpace.lockSlots && subSpace.lockSlots.length > 0) {
        // Soft delete lock slots
        const lockSlotRepository: Repository<LockSlot> =
          await this.repositoryService.getRepository(LockSlot);

        for (const lockSlot of subSpace.lockSlots) {
          if (lockSlot.isActive) {
            lockSlot.isActive = false;
            await lockSlotRepository.save(lockSlot);
          }
        }
      }

      // RESPONSE

      return {
        message: `SubSpace with id ${id} has been successfully deleted${cascade ? ' along with its related entities' : ''}.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /sub-spaces', error.message);
      throw error;
    }
  }
}
