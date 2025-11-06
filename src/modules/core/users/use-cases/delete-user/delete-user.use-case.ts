import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { DeleteUserDto } from 'src/modules/core/users/use-cases/delete-user/delete-user.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils/repository.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { ValidationUtils } from 'src/shared/validation/utils';
import { Repository } from 'typeorm';

import { User } from '../../entities/user.entity';

@Injectable({ scope: Scope.REQUEST })
export class DeleteUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteUserDto: DeleteUserDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteUserDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // FIND EXISTING MODEL

    const existingUser = await RepositoryUtils.validateAndGetEntity({
      repository: userRepository,
      id,
      fieldName: 'id',
      logger: this.logger,
    });

    // SOFT DELETE MODEL

    if (existingUser.isActive) {
      existingUser.isActive = false;
      await RepositoryUtils.save({
        repository: userRepository,
        entity: existingUser,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE

    return { data: { message: 'User deleted successfully' } };
  }
}
