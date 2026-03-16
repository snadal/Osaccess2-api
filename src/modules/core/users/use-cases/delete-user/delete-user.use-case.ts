import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { User } from '../../entities/user.entity';
import { DeleteUserDto } from './delete-user.dto';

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

    // FIND EXISTING MODEL (only active users, with role to check root)

    const existingUser = await userRepository.findOne({
      where: { id, isActive: true },
      relations: ['role'],
    });

    if (!existingUser) {
      throw new NotFoundException(`User with id ${id} not found.`);
    }

    if (existingUser.role?.name?.toUpperCase() === 'ROOT') {
      throw new ForbiddenException('The root user cannot be deleted.');
    }

    // SOFT DELETE MODEL

    existingUser.isActive = false;
    existingUser.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: userRepository,
      entity: existingUser,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'User deleted successfully' } };
  }
}
