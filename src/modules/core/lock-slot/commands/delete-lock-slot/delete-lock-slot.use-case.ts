import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { DeleteLockSlotDto } from './delete-lock-slot.dto';
import { LockSlot } from '../../entities/lock-slot.entity';
import { Lock } from 'src/modules/core/lock/entities/lock.entity';
import { Key } from 'src/modules/core/key/entities/key.entity';
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetLockSlotUseCase } from '../../queries/get-lock-slot/get-lock-slot.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class DeleteLockSlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
  ) {}

  async execute(
    deleteLockSlotDto: DeleteLockSlotDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id, cascade = true } = deleteLockSlotDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(`Lock slot ID is required.`);
      }

      // REPOSITORIES

      const lockSlotRepository: Repository<LockSlot> =
        await this.repositoryService.getRepository(LockSlot);

      // VALIDATE LOCK SLOT EXISTS

      const response = await this.getLockSlotUseCase.execute({
        id,
        include: [
          LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK,
          LOCK_SLOT_ENTITY_INCLUDE_ENUM.KEYS,
          LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK_SLOT_ACTIVITY,
        ],
      });

      const lockSlot = response.data;

      if (!lockSlot) {
        throw new NotFoundException(
          `LockSlot with id ${id} not found or already deleted.`,
        );
      }

      // SOFT DELETE LOCK SLOT

      lockSlot.isActive = false;
      await lockSlotRepository.save(lockSlot);

      // CASCADE DELETE RELATED ENTITIES

      if (cascade) {
        // Soft delete the associated lock
        if (lockSlot.lock) {
          const lockRepository: Repository<Lock> =
            await this.repositoryService.getRepository(Lock);

          const lock = await lockRepository.findOne({
            where: { id: lockSlot.lock.id, isActive: true },
          });

          if (lock) {
            lock.isActive = false;
            await lockRepository.save(lock);
          }
        }

        // Soft delete associated keys
        if (lockSlot.keys && lockSlot.keys.length > 0) {
          const keyRepository: Repository<Key> =
            await this.repositoryService.getRepository(Key);

          for (const key of lockSlot.keys) {
            const keyEntity = await keyRepository.findOne({
              where: { id: key.id, isActive: true },
            });

            if (keyEntity) {
              keyEntity.isActive = false;
              await keyRepository.save(keyEntity);
            }
          }
        }

        // Note: LockSlotActivity entities are not soft deleted as they don't have isActive field
        // They remain as historical records
      }

      // RESPONSE

      return {
        message: `LockSlot with id ${id} has been successfully deleted${cascade ? ' along with its related entities' : ''}.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /lock-slots', error.message);
      throw error;
    }
  }
}
