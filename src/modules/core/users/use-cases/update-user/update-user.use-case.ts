import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GetProfileUseCase } from 'src/modules/core/profiles/use-cases/get-profile/get-profile.use-case';
import { GetRoleUseCase } from 'src/modules/core/roles/use-cases/get-role/get-role.use-case';
import { GetShedulerUseCase } from 'src/modules/core/shedulers/use-cases/get-sheduler/get-sheduler.use-case';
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
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly getRoleUseCase: GetRoleUseCase,
    private readonly getShedulerUseCase: GetShedulerUseCase,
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

    // PROFILE VALIDATION

    const { profileId, roleId, shedulerId, ...updateData } = updateUserDto;
    let profile: any = null;
    let shouldRemoveProfile = false;
    let role: any = null;
    let shouldRemoveRole = false;
    let sheduler: any = null;
    let shouldRemoveSheduler = false;

    // Check if profileId is explicitly provided (including null)
    if ('profileId' in updateUserDto) {
      if (profileId === null) {
        // Explicitly remove profile
        shouldRemoveProfile = true;
        profile = null;
      } else if (profileId) {
        try {
          const profileResponse = await this.getProfileUseCase.execute({
            id: profileId,
          });
          profile = profileResponse.data;
        } catch (error) {
          this.logger.warn('PUT /users', error.message);
          throw new NotFoundException(
            `Profile with id ${profileId} not found.`,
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

    // SHEDULER VALIDATION

    // Check if shedulerId is explicitly provided (including null)
    if ('shedulerId' in updateUserDto) {
      if (shedulerId === null) {
        // Explicitly remove sheduler
        shouldRemoveSheduler = true;
        sheduler = null;
      } else if (shedulerId) {
        try {
          const shedulerResponse = await this.getShedulerUseCase.execute({
            id: shedulerId,
          });
          sheduler = shedulerResponse.data;
        } catch (error) {
          this.logger.warn('PUT /users', error.message);
          throw new NotFoundException(
            `Sheduler with id ${shedulerId} not found.`,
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

    // UPDATE PROFILE RELATION
    // Handle profile separately using relation query builder to properly update ManyToOne relation
    if (shouldRemoveProfile) {
      // Explicitly remove profile
      await userRepository
        .createQueryBuilder()
        .relation(User, 'profile')
        .of(existingUser.id)
        .set(null);
    } else if (profile) {
      await userRepository
        .createQueryBuilder()
        .relation(User, 'profile')
        .of(existingUser.id)
        .set(profile.id);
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

    // UPDATE SHEDULER RELATION
    // Handle sheduler separately using relation query builder to properly update ManyToOne relation
    if (shouldRemoveSheduler) {
      // Explicitly remove sheduler
      await userRepository
        .createQueryBuilder()
        .relation(User, 'sheduler')
        .of(existingUser.id)
        .set(null);
    } else if (sheduler) {
      await userRepository
        .createQueryBuilder()
        .relation(User, 'sheduler')
        .of(existingUser.id)
        .set(sheduler.id);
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
