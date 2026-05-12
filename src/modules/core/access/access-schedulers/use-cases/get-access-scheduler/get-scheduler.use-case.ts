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
import { GetSchedulerDto } from './get-scheduler.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetSchedulerUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getSchedulerDto: GetSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler & { users?: User[] }>> {
    // INPUT DESTRUCTURING

    const { id, name, includeDeleted, fields, includeRelations, includeUsers } =
      getSchedulerDto;

    // INPUT VALIDATION

    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY

    const schedulerRepository: Repository<AccessScheduler> =
      await this.repositoryService.getRepository(AccessScheduler);

    // BUILD QUERY

    const queryBuilder = schedulerRepository.createQueryBuilder('scheduler');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('scheduler.id = :id', { id });
    } else if (name) {
      queryBuilder.where('scheduler.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'scheduler',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: schedulerRepository,
      alias: 'scheduler',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: schedulerRepository,
      alias: 'scheduler',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const scheduler = await RepositoryUtils.getEntityByQueryBuilder<AccessScheduler>({
      queryBuilder,
      logger: this.logger,
    });

    if (!scheduler) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `Access scheduler with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // INCLUDE USERS BY SCHEDULER
    // Query users that have this scheduler using the schedulerId relation
    let users: User[] = [];
    if (includeUsers) {
      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      const userQueryBuilder = userRepository.createQueryBuilder('user');

      // Filter by scheduler relation (not @RelationId virtual property)
      userQueryBuilder.where('user.scheduler = :schedulerId', {
        schedulerId: scheduler.id,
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

    const responseData = includeUsers ? { ...scheduler, users } : scheduler;
    return { data: responseData };
  }
}
