import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessScheduler } from '../../entities/access-scheduler.entity';
import { DeleteSchedulerDto } from './delete-scheduler.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteSchedulerUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    deleteSchedulerDto: DeleteSchedulerDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteSchedulerDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const schedulerRepository: Repository<AccessScheduler> =
      await this.repositoryService.getRepository(AccessScheduler);

    // FIND EXISTING MODEL (only active schedulers)

    const qb = schedulerRepository.createQueryBuilder('scheduler');
    qb.where('scheduler.id = :id', { id });
    RepositoryUtils.applyActiveFilter({
      queryBuilder: qb,
      alias: 'scheduler',
      includeDeleted: false,
    });
    const existingScheduler =
      await RepositoryUtils.getEntityByQueryBuilder<AccessScheduler>({
        queryBuilder: qb,
        logger: this.logger,
      });

    if (!existingScheduler) {
      throw new NotFoundException(`Access scheduler with id ${id} not found.`);
    }

    // SOFT DELETE MODEL (set isActive to false)

    existingScheduler.isActive = false;
    existingScheduler.isEnabled = false;
    existingScheduler.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: schedulerRepository,
      entity: existingScheduler,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'Access scheduler deleted successfully' } };
  }
}
