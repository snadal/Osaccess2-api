import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { GetAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/get-access-profile/get-access-profile.use-case';
import { GetAccessSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/get-access-scheduler/get-access-scheduler.use-case';
import {
  assertRootUserNotMutable,
  resolveUserRoleName,
} from 'src/modules/core/iam/iam-root-protection';
import { GetRoleUseCase } from 'src/modules/core/iam/roles/use-cases/get-role/get-role.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { User, USER_ENTITY_INCLUDE_ENUM } from '../../entities/user.entity';
import { GetUserUseCase } from '../get-user/get-user.use-case';
import { UpdateUserDto } from './update-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateUserUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
    private readonly getRoleUseCase: GetRoleUseCase,
    private readonly getAccessSchedulerUseCase: GetAccessSchedulerUseCase,
  ) {}

  async execute(
    updateUserDto: UpdateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    // INPUT DESTRUCTURING

    const { id } = updateUserDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING USER

    let existingUser: User;
    try {
      const response = await this.getUserUseCase.execute({
        id,
        includeRelations: [USER_ENTITY_INCLUDE_ENUM.ROLE],
      });
      existingUser = response.data;
    } catch (error) {
      this.logger.warn('PUT /users', error.message);
      throw new NotFoundException(`User not found.`);
    }

    let resolvedRole: { name?: string | null } | null =
      existingUser.role ?? null;
    if (!existingUser.role?.name && existingUser.roleId !== null) {
      const roleResponse = await this.getRoleUseCase.execute({
        id: existingUser.roleId,
      });
      resolvedRole = roleResponse.data ?? null;
    }

    assertRootUserNotMutable(
      {
        role: { name: resolveUserRoleName(existingUser, resolvedRole) ?? null },
      },
      'update',
    );

    // EMAIL CONFLICT VALIDATION (DISABLED - Allow email conflicts)

    // CHECK THAT THERE IS DATA TO UPDATE

    if (Object.keys(updateUserDto).length === 0) {
      return {
        data: existingUser,
      };
    }

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // ACCESS_PROFILE VALIDATION

    const { accessProfileId, roleId, accessSchedulerId, ...updateData } =
      updateUserDto;
    let accessProfile: any = null;
    let shouldRemoveAccessProfile = false;
    let role: any = null;
    let shouldRemoveRole = false;
    let accessScheduler: any = null;
    let shouldRemoveAccessScheduler = false;

    // Check if accessProfileId is explicitly provided (including null)
    if ('accessProfileId' in updateUserDto) {
      if (accessProfileId === null) {
        // Explicitly remove accessProfile
        shouldRemoveAccessProfile = true;
        accessProfile = null;
      } else if (accessProfileId) {
        try {
          const accessProfileResponse =
            await this.getAccessProfileUseCase.execute({
              id: accessProfileId,
            });
          accessProfile = accessProfileResponse.data;
        } catch (error) {
          this.logger.warn('PUT /users', error.message);
          throw new NotFoundException(
            `AccessProfile with id ${accessProfileId} not found.`,
          );
        }
      }
    }

    // ROLE VALIDATION

    // Check if roleId is explicitly provided (including null)
    if ('roleId' in updateUserDto) {
      if (roleId === null) {
        // Explicitly remove role
        shouldRemoveRole = true;
        role = null;
      } else if (roleId) {
        try {
          const roleResponse = await this.getRoleUseCase.execute({
            id: roleId,
          });
          role = roleResponse.data;
        } catch (error) {
          this.logger.warn('PUT /users', error.message);
          throw new NotFoundException(`Role with id ${roleId} not found.`);
        }
      }
    }

    // ACCESS_SCHEDULER VALIDATION

    // Check if accessSchedulerId is explicitly provided (including null)
    if ('accessSchedulerId' in updateUserDto) {
      if (accessSchedulerId === null) {
        // Explicitly remove access scheduler
        shouldRemoveAccessScheduler = true;
        accessScheduler = null;
      } else if (accessSchedulerId) {
        try {
          const accessSchedulerResponse =
            await this.getAccessSchedulerUseCase.execute({
              id: accessSchedulerId,
            });
          accessScheduler = accessSchedulerResponse.data;
        } catch (error) {
          this.logger.warn('PUT /users', error.message);
          throw new NotFoundException(
            `Access scheduler with id ${accessSchedulerId} not found.`,
          );
        }
      }
    }

    // UPDATE - Use update() instead of save() to avoid overwriting fields that weren't loaded
    // (like password when select: false or not in fields array)

    // Build partial entity for update (only include fields that are being updated)
    const partialEntity: any = {
      ...updateData,
    };

    // UPDATE FIELDS (only if there are fields to update)
    if (Object.keys(partialEntity).length > 0) {
      await RepositoryUtils.update({
        repository: userRepository,
        criteria: existingUser.id,
        partialEntity,
        operation: 'updating',
        logger: this.logger,
      });
    }

    // UPDATE ACCESS_PROFILE RELATION
    // Handle accessProfile separately using relation query builder to properly update ManyToOne relation
    if (shouldRemoveAccessProfile) {
      // Explicitly remove accessProfile
      await userRepository
        .createQueryBuilder()
        .relation(User, 'accessProfile')
        .of(existingUser.id)
        .set(null);
    } else if (accessProfile) {
      await userRepository
        .createQueryBuilder()
        .relation(User, 'accessProfile')
        .of(existingUser.id)
        .set(accessProfile.id);
    }

    // UPDATE ROLE RELATION
    // Handle role separately using relation query builder to properly update ManyToOne relation
    if (shouldRemoveRole) {
      // Explicitly remove role
      await userRepository
        .createQueryBuilder()
        .relation(User, 'role')
        .of(existingUser.id)
        .set(null);
    } else if (role) {
      await userRepository
        .createQueryBuilder()
        .relation(User, 'role')
        .of(existingUser.id)
        .set(role.id);
    }

    // UPDATE ACCESS_SCHEDULER RELATION
    // Handle accessScheduler separately using relation query builder to properly update ManyToOne relation
    if (shouldRemoveAccessScheduler) {
      // Explicitly remove access scheduler
      await userRepository
        .createQueryBuilder()
        .relation(User, 'accessScheduler')
        .of(existingUser.id)
        .set(null);
    } else if (accessScheduler) {
      await userRepository
        .createQueryBuilder()
        .relation(User, 'accessScheduler')
        .of(existingUser.id)
        .set(accessScheduler.id);
    }

    // GET UPDATED USER (WITHOUT PASSWORD)
    const updatedUserResponse = await this.getUserUseCase.execute({
      id: existingUser.id,
    });
    const updatedUser = updatedUserResponse.data;

    // REMOVE SENSITIVE DATA FROM RESPONSE

    delete updatedUser.password;

    // RESPONSE

    return {
      data: updatedUser,
    };
  }
}
