import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { User } from 'src/modules/core/users/entities/user.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Sheduler } from '../../entities/shedulers.entity';
import { GetShedulerDto } from './get-sheduler.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetShedulerUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getShedulerDto: GetShedulerDto,
  ): Promise<CommonSingleResponseDto<Sheduler & { users?: User[] }>> {
    // INPUT DESTRUCTURING

    const { id, name, includeDeleted, fields, includeRelations, includeUsers } =
      getShedulerDto;

    // INPUT VALIDATION

    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY

    const shedulerRepository: Repository<Sheduler> =
      await this.repositoryService.getRepository(Sheduler);

    // BUILD QUERY

    const queryBuilder = shedulerRepository.createQueryBuilder('sheduler');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('sheduler.id = :id', { id });
    } else if (name) {
      queryBuilder.where('sheduler.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'sheduler',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: shedulerRepository,
      alias: 'sheduler',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: shedulerRepository,
      alias: 'sheduler',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const sheduler = await RepositoryUtils.getEntityByQueryBuilder<Sheduler>({
      queryBuilder,
      logger: this.logger,
    });

    if (!sheduler) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `Sheduler with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // INCLUDE USERS BY SHEDULER
    // Query users that have this sheduler using the shedulerId relation
    let users: User[] = [];
    if (includeUsers) {
      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      const userQueryBuilder = userRepository.createQueryBuilder('user');

      // Filter by shedulerId
      userQueryBuilder.where('user.shedulerId = :shedulerId', {
        shedulerId: sheduler.id,
      });

      // Apply active filter if needed
      RepositoryUtils.applyActiveFilter({
        queryBuilder: userQueryBuilder,
        alias: 'user',
        includeDeleted,
      });

      users = await userQueryBuilder.getMany();
    }

    // RESPONSE

    const responseData = includeUsers ? { ...sheduler, users } : sheduler;
    return { data: responseData };
  }
}
