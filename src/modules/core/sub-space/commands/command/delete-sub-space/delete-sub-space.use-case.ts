import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { DeleteSubSpaceDto } from './delete-sub-space.dto';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';
import { SubSpace } from '../../../entities/sub-space.entity';
import { SUB_SPACE_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetSubSpaceUseCase } from '../../../queries/get-sub-space/get-sub-space.use-case';

@Injectable({ scope: Scope.REQUEST })
export class DeleteSubSpaceUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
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
        throw new BadRequestException('SubSpace ID is required.');
      }

      // REPOSITORIES

      const subSpaceRepository: Repository<SubSpace> =
        await this.tenantRepositoryService.getRepository(SubSpace);

      // VALIDATE SUB SPACE EXISTS

      const subSpace = await this.getSubSpaceUseCase.execute({
        id,
        include: [SUB_SPACE_ENTITY_INCLUDE_ENUM.LOCK_SLOTS],
      });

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
          await this.tenantRepositoryService.getRepository(LockSlot);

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
