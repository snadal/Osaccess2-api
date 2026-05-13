import { Injectable, Scope } from '@nestjs/common';
import { ListUsersUseCase } from 'src/modules/core/iam/users/use-cases/list-users/list-users.use-case';
import { UpdateUserUseCase } from 'src/modules/core/iam/users/use-cases/update-user/update-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessScheduler } from '../../entities/access-scheduler.entity';
import { CreateAccessSchedulerDto } from './create-access-scheduler.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateAccessSchedulerUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(
    createAccessSchedulerDto: CreateAccessSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    // INPUT DESTRUCTURING

    const { name, userIds, ...rest } = createAccessSchedulerDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      name,
    });

    // REPOSITORY

    const accessSchedulerRepository: Repository<AccessScheduler> =
      await this.repositoryService.getRepository(AccessScheduler);

    // CONFLICT VALIDATION (case-insensitive, considering all access schedulers)

    await RepositoryUtils.checkConflictByFieldName({
      repository: accessSchedulerRepository,
      value: name,
      fieldName: 'name',
      caseInsensitive: true,
      logger: this.logger,
    });

    // CREATE MODEL

    const createdAccessSchedulerModel = accessSchedulerRepository.create({
      name,
      ...rest,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedAccessScheduler = await RepositoryUtils.save({
      repository: accessSchedulerRepository,
      entity: createdAccessSchedulerModel,
      operation: 'creating',
      logger: this.logger,
    });

    // ASSIGN USERS TO ACCESS SCHEDULER (FK: access_scheduler_id)
    if (userIds?.length > 0) {
      const usersQuery = await this.listUsersUseCase.execute({
        ids: userIds,
        limit: 1000, // Get all users
      });

      for (const user of usersQuery.data) {
        await this.updateUserUseCase.execute({
          id: user.id,
          accessSchedulerId: savedAccessScheduler.id,
        });
      }
    }

    // RESPONSE

    return { data: savedAccessScheduler };
  }
}
