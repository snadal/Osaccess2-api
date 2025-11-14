import { Injectable, Scope } from '@nestjs/common';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { DeleteLockSlotDto } from './delete-lock-slot.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteLockSlotUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    deleteLockSlotDto: DeleteLockSlotDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteLockSlotDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const lockSlotRepository: Repository<LockSlot> =
      await this.repositoryService.getRepository(LockSlot);

    // FIND EXISTING MODEL

    const existingLockSlot = await RepositoryUtils.getEntityByFieldName({
      repository: lockSlotRepository,
      id,
      logger: this.logger,
    });

    // SOFT DELETE MODEL

    if (existingLockSlot.isActive) {
      existingLockSlot.isActive = false;
      await RepositoryUtils.save({
        repository: lockSlotRepository,
        entity: existingLockSlot,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE

    return { data: { message: 'LockSlot deleted successfully' } };
  }
}
