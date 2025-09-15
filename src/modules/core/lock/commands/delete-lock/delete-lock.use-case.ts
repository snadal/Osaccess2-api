import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { DeleteLockDto } from './delete-lock.dto';
import { Lock } from '../../entities/lock.entity';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { LOCK_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetLockUseCase } from '../../queries/get-lock/get-lock.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class DeleteLockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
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
        await this.repositoryService.getRepository(Lock);

      // VALIDATE LOCK EXISTS

      const response = await this.getLockUseCase.execute({
        id,
        include: [LOCK_ENTITY_INCLUDE_ENUM.LOCK_SLOT],
      });

      const lock = response.data;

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
          await this.repositoryService.getRepository(LockSlot);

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
