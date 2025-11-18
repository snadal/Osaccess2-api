import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { AccessGroup } from 'src/modules/core/access-groups/entities/access-group.entity';
import { GetAccessGroupUseCase } from 'src/modules/core/access-groups/use-cases/get-access-group/get-access-group.use-case';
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
    private readonly getAccessGroupUseCase: GetAccessGroupUseCase,
  ) {}

  async execute(
    createUserDto: CreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    // INPUT DESTRUCTURING

    const { role, email, password, name, accessGroupId, ...rest } =
      createUserDto;

    // INPUT VALIDATION

    // If Guest, dont need email and password.
    if (role !== USER_ENTITY_ROLE_ENUM.GUEST) {
      ValidationUtils.validateRequiredFields({
        email,
        password,
        name,
      });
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

    // ACCESS GROUP VALIDATION

    let accessGroup: AccessGroup = null;

    if (accessGroupId) {
      try {
        const accessGroupResponse = await this.getAccessGroupUseCase.execute({
          id: accessGroupId,
        });
        accessGroup = accessGroupResponse.data;
      } catch (error) {
        this.logger.warn('POST /users', error.message);
        throw new NotFoundException(
          `Access group with id ${accessGroupId} not found.`,
        );
      }
    }

    // ENCRYPTION

    let hashedPassword: string | null = null;

    if (role !== USER_ENTITY_ROLE_ENUM.GUEST) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    // CREATE MODEL

    const createdUserModel = userRepository.create({
      name,
      email,
      password: hashedPassword,
      role,
      ...rest,
    });

    // ASSIGN ACCESS GROUP
    if (accessGroup) {
      createdUserModel.accessGroup = accessGroup;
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
