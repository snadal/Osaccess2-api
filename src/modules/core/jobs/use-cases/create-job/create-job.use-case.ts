import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Job } from 'src/modules/core/jobs/entities/job.entity';
import { CreateJobDto } from 'src/modules/core/jobs/use-cases/create-job/create-job.dto';
import { GetKeyUseCase } from 'src/modules/core/keys/use-cases/get-key/get-key.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class CreateJobUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getKeyUseCase: GetKeyUseCase,
  ) {}

  async execute(
    createJobDto: CreateJobDto,
  ): Promise<CommonSingleResponseDto<Job>> {
    const { keyId, name, queueName, status, payload } = createJobDto;

    ValidationUtils.validateRequiredFields({ keyId });

    const jobRepository: Repository<Job> =
      await this.repositoryService.getRepository(Job);

    let key;
    try {
      const keyResponse = await this.getKeyUseCase.execute({ id: keyId });
      key = keyResponse.data;
    } catch (error) {
      this.logger.warn('POST /jobs', error.message);
      throw new NotFoundException(`Key with id ${keyId} not found.`);
    }

    const createdJobModel = jobRepository.create({
      key,
      name,
      queueName,
      status,
      payload,
    });

    const savedJob = await RepositoryUtils.save({
      repository: jobRepository,
      entity: createdJobModel,
      operation: 'creating',
      logger: this.logger,
    });

    return { data: savedJob };
  }
}
