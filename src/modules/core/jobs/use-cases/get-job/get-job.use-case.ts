import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Job } from 'src/modules/core/jobs/entities/job.entity';
import { GetJobDto } from 'src/modules/core/jobs/use-cases/get-job/get-job.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetJobUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(getJobDto: GetJobDto): Promise<CommonSingleResponseDto<Job>> {
    const { id, includeDeleted, fields, includeRelations } = getJobDto;

    if (!id) {
      throw new BadRequestException(
        'Missing required field. Please provide id.',
      );
    }

    const jobRepository: Repository<Job> =
      await this.repositoryService.getRepository(Job);

    const queryBuilder = jobRepository.createQueryBuilder('job');

    queryBuilder.where('job.id = :id', { id });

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

    const job = await RepositoryUtils.getEntityByQueryBuilder<Job>({
      queryBuilder,
      logger: this.logger,
    });

    if (!job) {
      throw new NotFoundException(
        `Job with ID ${id} not found. Please provide a valid identifier.`,
      );
    }

    return { data: job };
  }
}
