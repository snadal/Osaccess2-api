import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessScheduler } from '../../entities/access-scheduler.entity';
import { DeleteAccessSchedulerDto } from './delete-access-scheduler.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteAccessSchedulerUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    deleteAccessSchedulerDto: DeleteAccessSchedulerDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteAccessSchedulerDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const accessSchedulerRepository: Repository<AccessScheduler> =
      await this.repositoryService.getRepository(AccessScheduler);

    // FIND EXISTING MODEL (only active access schedulers)

    const qb = accessSchedulerRepository.createQueryBuilder('accessScheduler');
    qb.where('accessScheduler.id = :id', { id });
    RepositoryUtils.applyActiveFilter({
      queryBuilder: qb,
      alias: 'accessScheduler',
      includeDeleted: false,
    });
    const existingAccessScheduler =
      await RepositoryUtils.getEntityByQueryBuilder<AccessScheduler>({
        queryBuilder: qb,
        logger: this.logger,
      });

    if (!existingAccessScheduler) {
      throw new NotFoundException(`Access scheduler with id ${id} not found.`);
    }

    // SOFT DELETE MODEL (set isActive to false)

    existingAccessScheduler.isActive = false;
    existingAccessScheduler.isEnabled = false;
    existingAccessScheduler.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: accessSchedulerRepository,
      entity: existingAccessScheduler,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'Access scheduler deleted successfully' } };
  }
}
