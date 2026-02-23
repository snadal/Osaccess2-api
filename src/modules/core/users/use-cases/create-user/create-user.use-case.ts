import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
import { GetProfileUseCase } from 'src/modules/core/profiles/use-cases/get-profile/get-profile.use-case';
import { GetRoleUseCase } from 'src/modules/core/roles/use-cases/get-role/get-role.use-case';
import { GetShedulerUseCase } from 'src/modules/core/shedulers/use-cases/get-sheduler/get-sheduler.use-case';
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
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly getRoleUseCase: GetRoleUseCase,
    private readonly getShedulerUseCase: GetShedulerUseCase,
  ) {}

  async execute(
    createUserDto: CreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    // INPUT DESTRUCTURING

    const { roleId, shedulerId, email, password, name, profileId, ...rest } =
      createUserDto;

    // INPUT VALIDATION

    // Validate required fields
    // Guest users (without email/password) are allowed - they typically have extension
    // Only require name, email and password are optional
    ValidationUtils.validateRequiredFields({
      name,
    });

    // If email is provided, password is required (for login capability)
    // If password is provided, email is required (for login capability)
    if (email && !password) {
      throw new BadRequestException(
        'Password is required when email is provided.',
      );
    }
    if (password && !email) {
      throw new BadRequestException(
        'Email is required when password is provided.',
      );
    }

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // CONFLICT VALIDATION
    // Only check email conflict if email is provided (not for GUEST users without email)
    if (email) {
      await RepositoryUtils.checkConflictByFieldName({
        repository: userRepository,
        value: email,
        fieldName: 'email',
        logger: this.logger,
      });
    }

    // PROFILE VALIDATION

    let profile: Profile = null;

    if (profileId) {
      try {
        const profileResponse = await this.getProfileUseCase.execute({
          id: profileId,
        });
        profile = profileResponse.data;
      } catch (error) {
        this.logger.warn('POST /users', error.message);
        throw new NotFoundException(`Profile with id ${profileId} not found.`);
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

    // SHEDULER VALIDATION

    let sheduler: any = null;

    if (shedulerId) {
      try {
        const shedulerResponse = await this.getShedulerUseCase.execute({
          id: shedulerId,
        });
        sheduler = shedulerResponse.data;
      } catch (error) {
        this.logger.warn('POST /users', error.message);
        throw new NotFoundException(
          `Sheduler with id ${shedulerId} not found.`,
        );
      }
    }

    // ENCRYPTION (only if password is provided)

    let hashedPassword: string | undefined = undefined;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    // CREATE MODEL

    const createdUserModel = userRepository.create({
      name,
      email: email || null,
      password: hashedPassword || null,
      ...rest,
    });

    // ASSIGN PROFILE
    if (profile) {
      createdUserModel.profile = profile;
    }

    // ASSIGN ROLE
    if (role) {
      createdUserModel.role = role;
    }

    // ASSIGN SHEDULER
    if (sheduler) {
      createdUserModel.sheduler = sheduler;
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
