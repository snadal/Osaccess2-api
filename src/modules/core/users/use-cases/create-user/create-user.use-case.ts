import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AccessGroup } from 'src/modules/core/access-groups/entities/access-group.entity';
import { GetAccessGroupUseCase } from 'src/modules/core/access-groups/use-cases/get-access-group/get-access-group.use-case';
import { GetRoleUseCase } from 'src/modules/core/roles/use-cases/get-role/get-role.use-case';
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
    private readonly getRoleUseCase: GetRoleUseCase,
  ) {}

  async execute(
    createUserDto: CreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    // INPUT DESTRUCTURING

    const { roleId, email, password, name, accessGroupId, ...rest } =
      createUserDto;

    // INPUT VALIDATION

    // Validate required fields (email, password, name) unless it's a guest user
    // Note: Guest users are identified by not having a roleId or having a specific guest role
    // For now, we'll require email, password, and name for all users
    ValidationUtils.validateRequiredFields({
      email,
      password,
      name,
    });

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

    // ENCRYPTION

    const hashedPassword = await bcrypt.hash(password, 10);

    // CREATE MODEL

    const createdUserModel = userRepository.create({
      name,
      email,
      password: hashedPassword,
      ...rest,
    });

    // ASSIGN ACCESS GROUP
    if (accessGroup) {
      createdUserModel.accessGroup = accessGroup;
    }

    // ASSIGN ROLE
    if (role) {
      createdUserModel.role = role;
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
