import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { ListUsersUseCase } from 'src/modules/core/iam/users/use-cases/list-users/list-users.use-case';
import { UpdateUserUseCase } from 'src/modules/core/iam/users/use-cases/update-user/update-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessScheduler } from '../../entities/access-scheduler.entity';
import { GetSchedulerUseCase } from '../get-scheduler/get-scheduler.use-case';
import { UpdateSchedulerDto } from './update-scheduler.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateSchedulerUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getSchedulerUseCase: GetSchedulerUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(
    updateSchedulerDto: UpdateSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    // INPUT DESTRUCTURING

    const { id, userIds, ...restUpdateData } = updateSchedulerDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // GET EXISTING SCHEDULER

    let existingScheduler: AccessScheduler;
    try {
      const response = await this.getSchedulerUseCase.execute({ id });
      existingScheduler = response.data;
    } catch (error) {
      this.logger.warn('PUT /access-schedulers', error.message);
      throw new NotFoundException(`Access scheduler not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    if (Object.keys(restUpdateData).length === 0 && userIds === undefined) {
      return {
        data: existingScheduler,
      };
    }

    // REPOSITORY

    const schedulerRepository: Repository<AccessScheduler> =
      await this.repositoryService.getRepository(AccessScheduler);

    // NAME CONFLICT VALIDATION (if name is being changed)
    // Case-insensitive duplicate check among all schedulers; exclude current scheduler

    if (updateSchedulerDto.name) {
      await RepositoryUtils.checkConflictByFieldName({
        repository: schedulerRepository,
        value: updateSchedulerDto.name,
        fieldName: 'name',
        caseInsensitive: true,
        excludeId: id,
        idFieldName: 'id',
        logger: this.logger,
      });
    }

    // UPDATE

    await RepositoryUtils.update({
      repository: schedulerRepository,
      criteria: id,
      partialEntity: restUpdateData,
      operation: 'updating',
      logger: this.logger,
    });

    // HANDLE USERS ASSIGNMENT
    // Update each user's scheduler field to match the scheduler name (as enum value)
    // If userIds is provided, compare with current users and only update what changed
    if (userIds !== undefined) {
      // Get current users with this scheduler
      const currentUsersResponse = await this.getSchedulerUseCase.execute({
        id: id,
        includeUsers: true,
      });
      const currentUsers = (currentUsersResponse.data as any).users || [];
      const currentUserIds = currentUsers.map((user: User) => user.id);
      const newUserIds = userIds || [];

      // Convert to Sets for efficient comparison
      const currentUserIdsSet = new Set(currentUserIds);
      const newUserIdsSet = new Set(newUserIds);

      // Find users to remove (in current but not in new)
      const usersToRemove = currentUserIds.filter(
        userId => !newUserIdsSet.has(userId),
      );

      // Find users to add (in new but not in current)
      const usersToAdd = newUserIds.filter(
        userId => !currentUserIdsSet.has(userId),
      );

      // Remove scheduler from users that are no longer in the scheduler
      if (usersToRemove.length > 0) {
        const usersToRemoveQuery = await this.listUsersUseCase.execute({
          ids: usersToRemove,
          limit: 1000,
        });

        for (const user of usersToRemoveQuery.data) {
          await this.updateUserUseCase.execute({
            id: user.id,
            schedulerId: null,
          });
        }
      }

      // Add scheduler to new users
      if (usersToAdd.length > 0) {
        const usersToAddQuery = await this.listUsersUseCase.execute({
          ids: usersToAdd,
          limit: 1000,
        });

        // Validate that all requested user IDs were found
        if (usersToAddQuery.data.length !== usersToAdd.length) {
          const foundUserIds = usersToAddQuery.data.map((u: User) => u.id);
          const missingUserIds = usersToAdd.filter(
            userId => !foundUserIds.includes(userId),
          );
          throw new NotFoundException(
            `Users with IDs [${missingUserIds.join(', ')}] not found.`,
          );
        }

        for (const user of usersToAddQuery.data) {
          await this.updateUserUseCase.execute({
            id: user.id,
            schedulerId: id,
          });
        }
      }
    }

    // GET UPDATED SCHEDULER
    const updatedSchedulerResponse = await this.getSchedulerUseCase.execute({
      id,
    });
    const updated = updatedSchedulerResponse.data;

    // RESPONSE

    return { data: updated };
  }
}
