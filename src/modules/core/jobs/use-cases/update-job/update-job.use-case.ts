import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Job } from 'src/modules/core/jobs/entities/job.entity';
import { GetJobUseCase } from 'src/modules/core/jobs/use-cases/get-job/get-job.use-case';
import { UpdateJobDto } from 'src/modules/core/jobs/use-cases/update-job/update-job.dto';
import { GetKeyUseCase } from 'src/modules/core/keys/use-cases/get-key/get-key.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class UpdateJobUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getJobUseCase: GetJobUseCase,
    private readonly getKeyUseCase: GetKeyUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateJobDto: UpdateJobDto,
  ): Promise<CommonSingleResponseDto<Job>> {
    const { id, keyId, ...rest } = updateJobDto;

    ValidationUtils.validateRequiredFields({ id });

    let existingJob: Job;
    try {
      const response = await this.getJobUseCase.execute({ id });
      existingJob = response.data;
    } catch (error) {
      this.logger.warn('PUT /jobs', error.message);
      throw new NotFoundException(`Job not found.`);
    }

    if (keyId !== undefined) {
      try {
        const keyResponse = await this.getKeyUseCase.execute({ id: keyId });
        existingJob.key = keyResponse.data;
        existingJob.keyId = keyId;
      } catch (error) {
        this.logger.warn('PUT /jobs', error.message);
        throw new NotFoundException(`Key with id ${keyId} not found.`);
      }
    }

    const { id: _, ...updateData } = updateJobDto;
    if (Object.keys(updateData).length === 0 && keyId === undefined) {
      return { data: existingJob };
    }

    const jobRepository: Repository<Job> =
      await this.repositoryService.getRepository(Job);

    // UPDATE FIELDS
    await RepositoryUtils.update({
      repository: jobRepository,
      criteria: id,
      partialEntity: rest,
      operation: 'updating',
      logger: this.logger,
    });

    // UPDATE KEY RELATION (if provided)
    if (keyId !== undefined) {
      if (keyId === null) {
        await jobRepository
          .createQueryBuilder()
          .relation(Job, 'key')
          .of(id)
          .set(null);
      } else {
        await jobRepository
          .createQueryBuilder()
          .relation(Job, 'key')
          .of(id)
          .set(keyId);
      }
    }

    // GET UPDATED JOB
    const updatedJobResponse = await this.getJobUseCase.execute({ id });
    const updated = updatedJobResponse.data;

    return { data: updated };
  }
}
