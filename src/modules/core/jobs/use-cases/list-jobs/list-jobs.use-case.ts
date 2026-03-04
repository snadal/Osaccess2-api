import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Job } from 'src/modules/core/jobs/entities/job.entity';
import { ListJobsDto } from 'src/modules/core/jobs/use-cases/list-jobs/list-jobs.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class ListJobsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(listJobsDto: ListJobsDto): Promise<CommonListResponseDto<Job>> {
    const {
      ids,
      keyIds,
      name,
      queueName,
      status,
      includeDeleted,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listJobsDto;

    const jobRepository: Repository<Job> =
      await this.repositoryService.getRepository(Job);

    const queryBuilder = jobRepository.createQueryBuilder('job');

    if (ids?.length > 0) {
      queryBuilder.andWhere('job.id IN (:...ids)', { ids });
    }
    if (keyIds?.length > 0) {
      queryBuilder.andWhere('job.keyId IN (:...keyIds)', { keyIds });
    }
    if (name) {
      queryBuilder.andWhere('LOWER(job.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }
    if (queueName) {
      queryBuilder.andWhere('LOWER(job.queueName) LIKE LOWER(:queueName)', {
        queueName: `%${queueName}%`,
      });
    }
    if (status) {
      queryBuilder.andWhere('job.status = :status', { status });
    }

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'job',
      includeDeleted,
    });

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: jobRepository,
      alias: 'job',
      fields,
    });

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: jobRepository,
      alias: 'job',
      relations: includeRelations,
    });

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: jobRepository,
      alias: 'job',
      sort,
      order,
    });

    RepositoryUtils.applyPagination({
      queryBuilder,
      page,
      limit,
    });

    const [jobs, total] = await RepositoryUtils.getEntitiesByQueryBuilder<Job>({
      queryBuilder,
      logger: this.logger,
    });

    if (ids?.length > 0) {
      const foundIds = jobs.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some jobs were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    return buildListResponse<Job>({
      data: jobs,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
