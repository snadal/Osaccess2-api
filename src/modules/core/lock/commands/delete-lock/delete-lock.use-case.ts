import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { DeleteLockDto } from './delete-lock.dto';
import { Lock } from '../../entities/lock.entity';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';
import { LOCK_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetLockUseCase } from '../../queries/get-lock/get-lock.use-case';

@Injectable({ scope: Scope.REQUEST })
export class DeleteLockUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
    private readonly getLockUseCase: GetLockUseCase,
  ) {}

  async execute(deleteLockDto: DeleteLockDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id, cascade = true } = deleteLockDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Lock ID is required.');
      }

      // REPOSITORIES

      const lockRepository: Repository<Lock> =
        await this.tenantRepositoryService.getRepository(Lock);

      // VALIDATE LOCK EXISTS

      const lock = await this.getLockUseCase.execute({
        id,
        include: [LOCK_ENTITY_INCLUDE_ENUM.LOCK_SLOT],
      });

      if (!lock) {
        throw new NotFoundException(
          `Lock with id ${id} not found or already deleted.`,
        );
      }

      // SOFT DELETE LOCK

      lock.isActive = false;
      await lockRepository.save(lock);

      // CASCADE DELETE RELATED ENTITIES

      if (cascade && lock.lockSlot) {
        // Soft delete the associated lock slot
        const lockSlotRepository: Repository<LockSlot> =
          await this.tenantRepositoryService.getRepository(LockSlot);

        const lockSlot = await lockSlotRepository.findOne({
          where: { id: lock.lockSlot.id, isActive: true },
        });

        if (lockSlot) {
          lockSlot.isActive = false;
          await lockSlotRepository.save(lockSlot);
        }
      }

      // RESPONSE

      return {
        message: `Lock with id ${id} has been successfully deleted${cascade ? ' along with its related entities' : ''}.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /locks', error.message);
      throw error;
    }
  }
}
