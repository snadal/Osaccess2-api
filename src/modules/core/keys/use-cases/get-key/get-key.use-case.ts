import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Key } from '../../entities/key.entity';
import { GetKeyDto } from './get-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(getKeyDto: GetKeyDto): Promise<CommonSingleResponseDto<Key>> {
    // INPUT DESTRUCTURING

    const {
      id,
      type,
      value,
      includeDeleted,
      includeSensitiveFields,
      fields,
      includeRelations,
    } = getKeyDto;

    // INPUT VALIDATION

    // At least one of id, or type and value must be provided
    if (!id && !(type && value)) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or type and value.',
      );
    }

    // REPOSITORY

    const keyRepository: Repository<Key> =
      await this.repositoryService.getRepository(Key);

    // BUILD QUERY

    const queryBuilder = keyRepository.createQueryBuilder('key');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('key.id = :id', { id });
    } else if (type && value) {
      queryBuilder.where('key.type = :type AND key.value = :value', {
        type,
        value,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'key',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: keyRepository,
      alias: 'key',
      fields,
    });

    // INCLUDE SENSITIVE FIELDS

    if (includeSensitiveFields) {
      const sensitiveFields = ['raw'];
      RepositoryUtils.applySensitiveFields({
        queryBuilder,
        repository: keyRepository,
        alias: 'key',
        sensitiveFields,
      });
    }

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: keyRepository,
      alias: 'key',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const key = await RepositoryUtils.getEntityByQueryBuilder<Key>({
      queryBuilder,
      logger: this.logger,
    });

    if (!key) {
      const identifier = id ? `ID ${id}` : `type ${type} and value ${value}`;
      throw new NotFoundException(
        `Key with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: key };
  }
}
