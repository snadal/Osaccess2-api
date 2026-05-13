import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessScheduler } from '../../entities/access-scheduler.entity';
import { GetAccessSchedulerDto } from './get-access-scheduler.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetAccessSchedulerUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getAccessSchedulerDto: GetAccessSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler & { users?: User[] }>> {
    // INPUT DESTRUCTURING

    const { id, name, includeDeleted, fields, includeRelations, includeUsers } =
      getAccessSchedulerDto;

    // INPUT VALIDATION

    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY

    const accessSchedulerRepository: Repository<AccessScheduler> =
      await this.repositoryService.getRepository(AccessScheduler);

    // BUILD QUERY

    const queryBuilder =
      accessSchedulerRepository.createQueryBuilder('accessScheduler');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('accessScheduler.id = :id', { id });
    } else if (name) {
      queryBuilder.where('accessScheduler.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessScheduler',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: accessSchedulerRepository,
      alias: 'accessScheduler',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: accessSchedulerRepository,
      alias: 'accessScheduler',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const accessScheduler =
      await RepositoryUtils.getEntityByQueryBuilder<AccessScheduler>({
        queryBuilder,
        logger: this.logger,
      });

    if (!accessScheduler) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `Access scheduler with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // INCLUDE USERS BY ACCESS SCHEDULER (FK column: access_scheduler_id)
    let users: User[] = [];
    if (includeUsers) {
      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      const userQueryBuilder = userRepository.createQueryBuilder('user');

      userQueryBuilder.where('user.accessSchedulerId = :accessSchedulerFk', {
        accessSchedulerFk: accessScheduler.id,
      });

      // Apply active filter if needed
      RepositoryUtils.applyActiveFilter({
        queryBuilder: userQueryBuilder,
        alias: 'user',
        includeDeleted,
      });

      const [fetchedUsers] =
        await RepositoryUtils.getEntitiesByQueryBuilder<User>({
          queryBuilder: userQueryBuilder,
          logger: this.logger,
        });
      users = fetchedUsers;
    }

    // RESPONSE

    const responseData = includeUsers
      ? { ...accessScheduler, users }
      : accessScheduler;
    return { data: responseData };
  }
}
