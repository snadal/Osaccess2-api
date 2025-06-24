import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { DeleteSubSpaceDto } from './delete-sub-space.dto';
import { SubSpace } from '../../entities/sub-space.entity';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class DeleteSubSpaceUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
  ) {}

  async execute(id: number, deleteSubSpaceDto: DeleteSubSpaceDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { cascade = true } = deleteSubSpaceDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('SubSpace ID is required.');
      }

      // REPOSITORIES

      const subSpaceRepository: Repository<SubSpace> =
        await this.tenantRepositoryService.getRepository(SubSpace);

      const lockSlotRepository: Repository<LockSlot> =
        await this.tenantRepositoryService.getRepository(LockSlot);

      // VALIDATE SUB SPACE EXISTS

      const subSpace = await subSpaceRepository.findOne({
        where: { id, isActive: true },
        relations: ['lockSlots'],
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

      if (cascade) {
        // Soft delete lock slots
        if (subSpace.lockSlots?.length > 0) {
          for (const lockSlot of subSpace.lockSlots) {
            if (lockSlot.isActive) {
              lockSlot.isActive = false;
              await lockSlotRepository.save(lockSlot);
            }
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