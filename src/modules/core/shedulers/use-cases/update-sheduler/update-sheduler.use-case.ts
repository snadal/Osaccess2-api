import {
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { User } from 'src/modules/core/users/entities/user.entity';
import { ListUsersUseCase } from 'src/modules/core/users/use-cases/list-users/list-users.use-case';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Sheduler } from '../../entities/shedulers.entity';
import { GetShedulerUseCase } from '../get-sheduler/get-sheduler.use-case';
import { UpdateShedulerDto } from './update-sheduler.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateShedulerUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getShedulerUseCase: GetShedulerUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(
    updateShedulerDto: UpdateShedulerDto,
  ): Promise<CommonSingleResponseDto<Sheduler>> {
    // INPUT DESTRUCTURING

    const { id, userIds, ...restUpdateData } = updateShedulerDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // GET EXISTING SHEDULER

    let existingSheduler: Sheduler;
    try {
      const response = await this.getShedulerUseCase.execute({ id });
      existingSheduler = response.data;
    } catch (error) {
      this.logger.warn('PUT /shedulers', error.message);
      throw new NotFoundException(`Sheduler not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    if (Object.keys(restUpdateData).length === 0 && userIds === undefined) {
      return {
        data: existingSheduler,
      };
    }

    // REPOSITORY

    const shedulerRepository: Repository<Sheduler> =
      await this.repositoryService.getRepository(Sheduler);

    // NAME CONFLICT VALIDATION (if name is being changed)

    if (
      updateShedulerDto.name &&
      updateShedulerDto.name !== existingSheduler.name
    ) {
      const existingShedulerWithName = await shedulerRepository.findOne({
        where: { name: updateShedulerDto.name } as any,
      });

      if (existingShedulerWithName && existingShedulerWithName.id !== id) {
        throw new ConflictException(
          `Sheduler with name '${updateShedulerDto.name}' already exists.`,
        );
      }
    }

    // UPDATE

    const updatedSheduler = await RepositoryUtils.save({
      repository: shedulerRepository,
      entity: {
        ...existingSheduler,
        ...restUpdateData,
      } as Sheduler,
      operation: 'updating',
      logger: this.logger,
    });

    // HANDLE USERS ASSIGNMENT
    // Update each user's sheduler field to match the sheduler name (as enum value)
    // If userIds is provided, compare with current users and only update what changed
    if (userIds !== undefined) {
      // Get current users with this sheduler
      const currentUsersResponse = await this.getShedulerUseCase.execute({
        id: updatedSheduler.id,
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

      // Remove sheduler from users that are no longer in the sheduler
      if (usersToRemove.length > 0) {
        const usersToRemoveQuery = await this.listUsersUseCase.execute({
          ids: usersToRemove,
          limit: 1000,
        });

        for (const user of usersToRemoveQuery.data) {
          await this.updateUserUseCase.execute({
            id: user.id,
            shedulerId: null,
          });
        }
      }

      // Add sheduler to new users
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
            shedulerId: updatedSheduler.id,
          });
        }
      }
    }

    // RESPONSE

    return { data: updatedSheduler };
  }
}
