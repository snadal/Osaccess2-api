import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { MarkLockInitializationDto } from './mark-lock-initialization.dto';

@Injectable({ scope: Scope.REQUEST })
export class MarkLockInitializationUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    id: number,
    markLockInitializationDto: MarkLockInitializationDto,
  ): Promise<CommonSingleResponseDto<Lock>> {
    // INPUT DESTRUCTURING

    const { success } = markLockInitializationDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
      success,
    });

    // REPOSITORY

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    // FIND EXISTING LOCK

    const existingLock = await lockRepository.findOne({
      where: { id, isActive: true },
    });

    if (!existingLock) {
      throw new NotFoundException(
        `Lock with id ${id} not found or is inactive.`,
      );
    }

    // UPDATE INITIALIZATION STATUS

    if (success) {
      existingLock.hasSuccessInitialization = true;
      this.logger.info(
        `PUT /locks/${id}/mark-initialization`,
        `Lock ${id} initialization marked as successful`,
      );
    } else {
      existingLock.hasSuccessInitialization = false;
      this.logger.info(
        `PUT /locks/${id}/mark-initialization`,
        `Lock ${id} initialization marked as failed`,
      );
    }

    // SAVE UPDATED LOCK

    const updatedLock = await RepositoryUtils.save({
      repository: lockRepository,
      entity: existingLock,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: updatedLock };
  }
}
