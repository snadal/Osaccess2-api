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
import { GetAccessSchedulerUseCase } from '../get-access-scheduler/get-access-scheduler.use-case';
import { UpdateAccessSchedulerDto } from './update-access-scheduler.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateAccessSchedulerUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getAccessSchedulerUseCase: GetAccessSchedulerUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(
    updateAccessSchedulerDto: UpdateAccessSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    // INPUT DESTRUCTURING

    const { id, userIds, ...restUpdateData } = updateAccessSchedulerDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // GET EXISTING ACCESS SCHEDULER

    let existingAccessScheduler: AccessScheduler;
    try {
      const response = await this.getAccessSchedulerUseCase.execute({ id });
      existingAccessScheduler = response.data;
    } catch (error) {
      this.logger.warn('PUT /access-schedulers', error.message);
      throw new NotFoundException(`Access scheduler not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    if (Object.keys(restUpdateData).length === 0 && userIds === undefined) {
      return {
        data: existingAccessScheduler,
      };
    }

    // REPOSITORY

    const accessSchedulerRepository: Repository<AccessScheduler> =
      await this.repositoryService.getRepository(AccessScheduler);

    // NAME CONFLICT VALIDATION (if name is being changed)
    // Case-insensitive duplicate check among all access schedulers; exclude current row

    if (updateAccessSchedulerDto.name) {
      await RepositoryUtils.checkConflictByFieldName({
        repository: accessSchedulerRepository,
        value: updateAccessSchedulerDto.name,
        fieldName: 'name',
        caseInsensitive: true,
        excludeId: id,
        idFieldName: 'id',
        logger: this.logger,
      });
    }

    // UPDATE

    await RepositoryUtils.update({
      repository: accessSchedulerRepository,
      criteria: id,
      partialEntity: restUpdateData,
      operation: 'updating',
      logger: this.logger,
    });

    // HANDLE USERS ASSIGNMENT
    // Update each user's accessScheduler relation when userIds is provided
    if (userIds !== undefined) {
      // Get current users with this access scheduler
      const currentUsersResponse = await this.getAccessSchedulerUseCase.execute(
        {
          id: id,
          includeUsers: true,
        },
      );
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

      // Remove access scheduler from users that are no longer assigned
      if (usersToRemove.length > 0) {
        const usersToRemoveQuery = await this.listUsersUseCase.execute({
          ids: usersToRemove,
          limit: 1000,
        });

        for (const user of usersToRemoveQuery.data) {
          await this.updateUserUseCase.execute({
            id: user.id,
            accessSchedulerId: null,
          });
        }
      }

      // Assign access scheduler to new users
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
            accessSchedulerId: id,
          });
        }
      }
    }

    // GET UPDATED ACCESS SCHEDULER
    const updatedAccessSchedulerResponse =
      await this.getAccessSchedulerUseCase.execute({
        id,
      });
    const updated = updatedAccessSchedulerResponse.data;

    // RESPONSE

    return { data: updated };
  }
}
