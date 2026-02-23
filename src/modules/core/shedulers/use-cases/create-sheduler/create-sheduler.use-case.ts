import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ListUsersUseCase } from 'src/modules/core/users/use-cases/list-users/list-users.use-case';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Sheduler } from '../../entities/shedulers.entity';
import { CreateShedulerDto } from './create-sheduler.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateShedulerUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(
    createShedulerDto: CreateShedulerDto,
  ): Promise<CommonSingleResponseDto<Sheduler>> {
    // INPUT DESTRUCTURING

    const { name, userIds, ...rest } = createShedulerDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      name,
    });

    // REPOSITORY

    const shedulerRepository: Repository<Sheduler> =
      await this.repositoryService.getRepository(Sheduler);

    // CONFLICT VALIDATION

    await RepositoryUtils.checkConflictByFieldName({
      repository: shedulerRepository,
      value: name,
      fieldName: 'name',
      logger: this.logger,
    });

    // CREATE MODEL

    const createdShedulerModel = shedulerRepository.create({
      name,
      ...rest,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedSheduler = await RepositoryUtils.save({
      repository: shedulerRepository,
      entity: createdShedulerModel,
      operation: 'creating',
      logger: this.logger,
    });

    // ASSIGN USERS TO SHEDULER
    // Update each user's shedulerId to point to this sheduler
    if (userIds?.length > 0) {
      const usersQuery = await this.listUsersUseCase.execute({
        ids: userIds,
        limit: 1000, // Get all users
      });

      for (const user of usersQuery.data) {
        await this.updateUserUseCase.execute({
          id: user.id,
          shedulerId: savedSheduler.id,
        });
      }
    }

    // RESPONSE

    return { data: savedSheduler };
  }
}
