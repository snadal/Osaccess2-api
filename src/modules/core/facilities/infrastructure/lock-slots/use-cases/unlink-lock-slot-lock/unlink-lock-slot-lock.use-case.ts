import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { DeleteLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/delete-lock/delete-lock.use-case';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { UnlinkLockSlotLockDto } from './unlink-lock-slot-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class UnlinkLockSlotLockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    @Inject(forwardRef(() => DeleteLockUseCase))
    private readonly deleteLockUseCase: DeleteLockUseCase,
  ) {}

  async execute(
    unlinkLockSlotLockDto: UnlinkLockSlotLockDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { lockSlotId } = unlinkLockSlotLockDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ lockSlotId });

    // REPOSITORY

    const lockSlotRepository: Repository<LockSlot> =
      await this.repositoryService.getRepository(LockSlot);

    // FIND EXISTING LOCKSLOT WITH LOCK RELATION

    const existingLockSlot = await lockSlotRepository.findOne({
      where: { id: lockSlotId, isActive: true },
      relations: ['lock'],
    });

    if (!existingLockSlot) {
      throw new NotFoundException(
        `LockSlot with id ${lockSlotId} not found or is inactive.`,
      );
    }

    // CHECK IF LOCKSLOT HAS AN ASSOCIATED LOCK

    if (!existingLockSlot.lock) {
      return {
        data: {
          message: 'LockSlot has no associated Lock to unlink.',
        },
      };
    }

    // DELETE THE ASSOCIATED LOCK (keeps LockSlot active)

    const lockId = existingLockSlot.lock.id;

    await this.deleteLockUseCase.execute({
      id: lockId,
    });

    this.logger.info(
      `DELETE /lock-slots/${lockSlotId}/lock`,
      `Lock ${lockId} unlinked from LockSlot ${lockSlotId}`,
    );

    // RESPONSE

    return {
      data: {
        message: `Lock successfully unlinked from LockSlot ${lockSlotId}`,
      },
    };
  }
}
