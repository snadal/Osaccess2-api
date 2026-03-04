import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Job } from 'src/modules/core/jobs/entities/job.entity';
import { DeleteJobDto } from 'src/modules/core/jobs/use-cases/delete-job/delete-job.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class DeleteJobUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(deleteJobDto: DeleteJobDto): Promise<CommonDeleteResponseDto> {
    const { id } = deleteJobDto;

    ValidationUtils.validateRequiredFields({ id });

    const jobRepository: Repository<Job> =
      await this.repositoryService.getRepository(Job);

    const existingJob = await jobRepository.findOne({
      where: { id, isActive: true },
    });

    if (!existingJob) {
      throw new NotFoundException(`Job with id ${id} not found.`);
    }

    existingJob.isActive = false;
    existingJob.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: jobRepository,
      entity: existingJob,
      operation: 'deleting',
      logger: this.logger,
    });

    return { data: { message: 'Job deleted successfully' } };
  }
}
