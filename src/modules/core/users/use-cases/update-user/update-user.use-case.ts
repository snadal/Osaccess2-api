import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GetAccessGroupUseCase } from 'src/modules/core/access-groups/use-cases/get-access-group/get-access-group.use-case';
import { GetRoleUseCase } from 'src/modules/core/roles/use-cases/get-role/get-role.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { User } from '../../entities/user.entity';
import { GetUserUseCase } from '../get-user/get-user.use-case';
import { UpdateUserDto } from './update-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getAccessGroupUseCase: GetAccessGroupUseCase,
    private readonly getRoleUseCase: GetRoleUseCase,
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
      const response = await this.getUserUseCase.execute({ id });
      existingUser = response.data;
    } catch (error) {
      this.logger.warn('PUT /users', error.message);
      throw new NotFoundException(`User not found.`);
    }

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

    // ACCESS GROUP VALIDATION

    const { accessGroupId, roleId, ...updateData } = updateUserDto;
    let accessGroup: any = null;
    let shouldRemoveAccessGroup = false;
    let role: any = null;
    let shouldRemoveRole = false;

    // Check if accessGroupId is explicitly provided (including null)
    if ('accessGroupId' in updateUserDto) {
      if (accessGroupId === null) {
        // Explicitly remove access group
        shouldRemoveAccessGroup = true;
        accessGroup = null;
      } else if (accessGroupId) {
        try {
          const accessGroupResponse = await this.getAccessGroupUseCase.execute({
            id: accessGroupId,
          });
          accessGroup = accessGroupResponse.data;
        } catch (error) {
          this.logger.warn('PUT /users', error.message);
          throw new NotFoundException(
            `Access group with id ${accessGroupId} not found.`,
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

    // UPDATE ACCESS GROUP RELATION
    // Handle accessGroup separately using relation query builder to properly update ManyToOne relation
    if (shouldRemoveAccessGroup) {
      // Explicitly remove access group
      await userRepository
        .createQueryBuilder()
        .relation(User, 'accessGroup')
        .of(existingUser.id)
        .set(null);
    } else if (accessGroup) {
      await userRepository
        .createQueryBuilder()
        .relation(User, 'accessGroup')
        .of(existingUser.id)
        .set(accessGroup.id);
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
