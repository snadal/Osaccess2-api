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

import { User, USER_ENTITY_INCLUDE_ENUM } from '../../entities/user.entity';
import { GetUserUseCase } from '../get-user/get-user.use-case';
import { DeleteUserDto } from './delete-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    //private readonly deletePermissionUseCase: DeletePermissionUseCase,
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

    let existingUser: User = null;

    const existingUserResponse = await this.getUserUseCase.execute({
      id,
      includeRelations: [USER_ENTITY_INCLUDE_ENUM.OWNED_PERMISSIONS],
    });
    existingUser = existingUserResponse.data;

    if (!existingUser) {
      throw new NotFoundException(`User with id ${id} not found.`);
    }

    if (existingUser.role?.name?.toUpperCase() === 'ROOT') {
      throw new ForbiddenException('The root user cannot be deleted.');
    }

    // SOFT DELETE USER'S PERMISSIONS

    const userPermissions = existingUser.ownedPermissions?.filter(
      permission => permission.isActive !== false,
    );

    for (const _permission of userPermissions) {
      //await this.deletePermissionUseCase.execute({ id: permission.id });
    }

    // SOFT DELETE MODEL

    existingUser.isActive = false;
    existingUser.deletedAt = new Date();
    existingUser.role = null;
    existingUser.profile = null;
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
