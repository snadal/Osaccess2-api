import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Lock } from 'src/modules/core/locks/entities/lock.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { GetLockDto } from './get-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetLockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(getLockDto: GetLockDto): Promise<{ data: Lock }> {
    // INPUT DESTRUCTURING

    const { id, alias, externalId, fields, include } = getLockDto;

    // INPUT VALIDATION

    if (!id && !alias && !externalId) {
      throw new BadRequestException(
        'No identifier was provided. Please provide either id, alias, or externalId.',
      );
    }

    // REPOSITORY

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    // BUILD QUERY

    const queryBuilder = lockRepository.createQueryBuilder('Lock');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('Lock.id = :id', { id });
    } else if (alias) {
      queryBuilder.where('Lock.alias = :alias', { alias });
    } else if (externalId) {
      queryBuilder.where('Lock.externalId = :externalId', { externalId });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'Lock',
      includeDeleted: false,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: lockRepository,
      alias: 'Lock',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: lockRepository,
      alias: 'Lock',
      relations: include,
    });

    // QUERY EXECUTION

    const lock = await RepositoryUtils.getEntityByQueryBuilder<Lock>({
      queryBuilder,
      logger: this.logger,
    });

    if (!lock) {
      const identifier = id
        ? `ID ${id}`
        : alias
          ? `alias ${alias}`
          : `externalId ${externalId}`;
      throw new NotFoundException(
        `Lock with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return {
      data: lock,
    };
  }
}
