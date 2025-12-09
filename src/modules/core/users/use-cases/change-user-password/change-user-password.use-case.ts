import {
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnauthorizedException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import * as bcrypt from 'bcrypt';
import { Request } from 'express';
import { USER_ENTITY_FIELDS_ENUM } from 'src/lib/constants/entity-enum.constant';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { User } from '../../entities/user.entity';
import { GetUserUseCase } from '../get-user/get-user.use-case';
import { ChangeUserPasswordDto } from './change-user-password.dto';

@Injectable({ scope: Scope.REQUEST })
export class ChangeUserPasswordUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(
    changeUserPasswordDto: ChangeUserPasswordDto,
  ): Promise<CommonSingleResponseDto<User>> {
    // INPUT DESTRUCTURING

    const { id, currentPassword, newPassword } = changeUserPasswordDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
      newPassword,
    });

    // GET EXISTING USER WITH PASSWORD

    let existingUser: User;
    try {
      const response = await this.getUserUseCase.execute({
        id,
        fields: [
          USER_ENTITY_FIELDS_ENUM.ID,
          USER_ENTITY_FIELDS_ENUM.EMAIL,
          USER_ENTITY_FIELDS_ENUM.PASSWORD,
        ],
        includeSensitiveFields: true,
      });
      existingUser = response.data;
    } catch (error) {
      this.logger.warn('PUT /users/:id/password', error.message);
      throw new NotFoundException(`User not found.`);
    }

    // VALIDATE CURRENT PASSWORD (only if user already has a password)

    if (existingUser.password) {
      // User has a password, so currentPassword is required
      if (!currentPassword) {
        throw new UnauthorizedException(
          `Current password is required to change an existing password.`,
        );
      }

      const isCurrentPasswordValid = await bcrypt.compare(
        currentPassword,
        existingUser.password,
      );

      if (!isCurrentPasswordValid) {
        throw new UnauthorizedException(
          `Invalid current password. Please provide the correct current password.`,
        );
      }

      // VALIDATE NEW PASSWORD IS DIFFERENT

      const isNewPasswordSame = await bcrypt.compare(
        newPassword,
        existingUser.password,
      );

      if (isNewPasswordSame) {
        throw new UnauthorizedException(
          `New password must be different from the current password.`,
        );
      }
    } else {
      // User doesn't have a password, allow setting a new one without currentPassword
      // currentPassword is optional in this case
    }

    // HASH NEW PASSWORD

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // UPDATE PASSWORD

    await RepositoryUtils.update({
      repository: userRepository,
      criteria: existingUser.id,
      partialEntity: {
        password: hashedNewPassword,
      },
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED USER (WITHOUT PASSWORD)

    const updatedUserResponse = await this.getUserUseCase.execute({
      id: existingUser.id,
    });

    // RESPONSE

    return {
      data: updatedUserResponse.data,
    };
  }
}
