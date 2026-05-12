import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { GetAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/get-access-profile/get-access-profile.use-case';
import { GetSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/get-scheduler/get-scheduler.use-case';
import { GetRoleUseCase } from 'src/modules/core/iam/roles/use-cases/get-role/get-role.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { User } from '../../entities/user.entity';
import { CreateUserDto } from './create-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateUserUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
    private readonly getRoleUseCase: GetRoleUseCase,
    private readonly getSchedulerUseCase: GetSchedulerUseCase,
  ) {}

  async execute(
    createUserDto: CreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    // INPUT DESTRUCTURING

    const {
      extension,
      roleId,
      schedulerId,
      email,
      password,
      name,
      phoneNumber,
      accessProfileId,
      hasOSAccessAccount,
      ...rest
    } = createUserDto;

    // INPUT VALIDATION

    // Validate required fields
    // Guest users (without email/password) are allowed - they typically have extension
    // Only require name, email and password are optional
    ValidationUtils.validateRequiredFields({
      name,
    });

    // If OSAccess account is requested, both email and password are required
    if (hasOSAccessAccount) {
      if (!email) {
        throw new BadRequestException(
          'Email is required when hasOSAccessAccount is true.',
        );
      }
      if (!password) {
        throw new BadRequestException(
          'Password is required when hasOSAccessAccount is true.',
        );
      }
    }

    // If password is provided, email is required (for login capability)
    // (email without password is allowed when hasOSAccessAccount is false)
    if (password && !email) {
      throw new BadRequestException(
        'Email is required when password is provided.',
      );
    }

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // If a user exists with the same email+extension but is inactive,
    // we restore it instead of creating a new record.
    let userToRestore: User | null = null;

    // CONFLICT VALIDATION
    // Only check email conflict if email is provided (not for GUEST users without email)
    if (email) {
      // Email uniqueness is enforced per extension. If the user exists but is inactive,
      // we restore/reactivate it and apply the new DTO values.
      const existingUser = await userRepository.findOne({
        where: { email, extension },
      });

      if (existingUser) {
        if (existingUser.isActive === false) {
          userToRestore = existingUser;
        } else {
          throw new ConflictException(
            `User with email '${email}' already exists.`,
          );
        }
      }
    }

    // ACCESS_PROFILE VALIDATION

    let accessProfile: AccessProfile = null;

    if (accessProfileId) {
      try {
        const accessProfileResponse =
          await this.getAccessProfileUseCase.execute({
            id: accessProfileId,
          });
        accessProfile = accessProfileResponse.data;
      } catch (error) {
        this.logger.warn('POST /users', error.message);
        throw new NotFoundException(
          `AccessProfile with id ${accessProfileId} not found.`,
        );
      }
    }

    // ROLE VALIDATION

    let role: any = null;

    if (roleId) {
      try {
        const roleResponse = await this.getRoleUseCase.execute({
          id: roleId,
        });
        role = roleResponse.data;
      } catch (error) {
        this.logger.warn('POST /users', error.message);
        throw new NotFoundException(`Role with id ${roleId} not found.`);
      }
    }

    // SCHEDULER VALIDATION

    let scheduler: any = null;

    if (schedulerId) {
      try {
        const schedulerResponse = await this.getSchedulerUseCase.execute({
          id: schedulerId,
        });
        scheduler = schedulerResponse.data;
      } catch (error) {
        this.logger.warn('POST /users', error.message);
        throw new NotFoundException(
          `Access scheduler with id ${schedulerId} not found.`,
        );
      }
    }

    // ENCRYPTION (only if password is provided)

    let hashedPassword: string | undefined = undefined;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    if (userToRestore) {
      // Restore and update using latest DTO values
      userToRestore.isActive = true;
      userToRestore.deletedAt = null;

      userToRestore.extension = extension;
      userToRestore.name = name;
      userToRestore.email = email || null;
      userToRestore.phoneNumber = phoneNumber ?? null;
      userToRestore.hasOSAccessAccount = hasOSAccessAccount ?? false;

      // Apply remaining flags/fields (e.g. hasUpaccessKeyAccount, hasRentandpassAccount, etc.)
      Object.assign(userToRestore, rest);

      // Only update password if provided; otherwise keep existing password.
      if (hashedPassword) {
        userToRestore.password = hashedPassword;
      }
    }

    // If we restored an inactive user, assign validated relations and persist.
    if (userToRestore) {
      userToRestore.accessProfile = accessProfile ?? null;
      userToRestore.role = role ?? null;
      userToRestore.scheduler = scheduler ?? null;

      const savedUser = await RepositoryUtils.save({
        repository: userRepository,
        entity: userToRestore,
        operation: 'updating',
        logger: this.logger,
      });

      delete savedUser.password;
      return { data: savedUser };
    }

    // CREATE MODEL

    const createdUserModel = userRepository.create({
      extension,
      name,
      email: email || null,
      phoneNumber: phoneNumber ?? null,
      password: hashedPassword || null,
      hasOSAccessAccount: hasOSAccessAccount ?? false,
      ...rest,
    });

    // ASSIGN ACCESS_PROFILE
    if (accessProfile) {
      createdUserModel.accessProfile = accessProfile;
    }

    // ASSIGN ROLE
    if (role) {
      createdUserModel.role = role;
    }

    // ASSIGN SCHEDULER
    if (scheduler) {
      createdUserModel.scheduler = scheduler;
    }

    // SAVE NEW MODEL TO DATABASE

    const savedUser = await RepositoryUtils.save({
      repository: userRepository,
      entity: createdUserModel,
      operation: 'creating',
      logger: this.logger,
    });

    // REMOVE SENSITIVE DATA FROM RESPONSE

    delete savedUser.password;

    // RESPONSE

    return { data: savedUser };
  }
}
