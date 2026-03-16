import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ListUsersUseCase } from 'src/modules/core/users/use-cases/list-users/list-users.use-case';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Scheduler } from '../../entities/schedulers.entity';
import { CreateSchedulerDto } from './create-scheduler.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateSchedulerUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(
    createSchedulerDto: CreateSchedulerDto,
  ): Promise<CommonSingleResponseDto<Scheduler>> {
    // INPUT DESTRUCTURING

    const { name, userIds, ...rest } = createSchedulerDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      name,
    });

    // REPOSITORY

    const schedulerRepository: Repository<Scheduler> =
      await this.repositoryService.getRepository(Scheduler);

    // CONFLICT VALIDATION (case-insensitive, considering all schedulers)

    await RepositoryUtils.checkConflictByFieldName({
      repository: schedulerRepository,
      value: name,
      fieldName: 'name',
      caseInsensitive: true,
      logger: this.logger,
    });

    // CREATE MODEL

    const createdSchedulerModel = schedulerRepository.create({
      name,
      ...rest,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedScheduler = await RepositoryUtils.save({
      repository: schedulerRepository,
      entity: createdSchedulerModel,
      operation: 'creating',
      logger: this.logger,
    });

    // ASSIGN USERS TO SCHEDULER
    // Update each user's schedulerId to point to this scheduler
    if (userIds?.length > 0) {
      const usersQuery = await this.listUsersUseCase.execute({
        ids: userIds,
        limit: 1000, // Get all users
      });

      for (const user of usersQuery.data) {
        await this.updateUserUseCase.execute({
          id: user.id,
          schedulerId: savedScheduler.id,
        });
      }
    }

    // RESPONSE

    return { data: savedScheduler };
  }
}
