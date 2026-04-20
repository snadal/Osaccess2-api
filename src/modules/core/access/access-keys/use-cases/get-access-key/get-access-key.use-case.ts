import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessKey } from '../../entities/access-key.entity';
import { GetAccessKeyDto } from './get-access-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetAccessKeyUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getAccessKeyDto: GetAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    // INPUT DESTRUCTURING

    const {
      id,
      type,
      value,
      includeDeleted,
      includeSensitiveFields,
      fields,
      includeRelations,
    } = getAccessKeyDto;

    // INPUT VALIDATION

    // At least one of id, or type and value must be provided
    if (!id && !(type && value)) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or type and value.',
      );
    }

    // REPOSITORY

    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);

    // BUILD QUERY

    const queryBuilder = keyRepository.createQueryBuilder('accessKey');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('accessKey.id = :id', { id });
    } else if (type && value) {
      queryBuilder.where(
        'accessKey.type = :type AND accessKey.value = :value',
        {
          type,
          value,
        },
      );
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessKey',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: keyRepository,
      alias: 'accessKey',
      fields,
    });

    // INCLUDE SENSITIVE FIELDS

    if (includeSensitiveFields) {
      const sensitiveFields = ['raw'];
      RepositoryUtils.applySensitiveFields({
        queryBuilder,
        repository: keyRepository,
        alias: 'accessKey',
        sensitiveFields,
      });
    }

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: keyRepository,
      alias: 'accessKey',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const key = await RepositoryUtils.getEntityByQueryBuilder<AccessKey>({
      queryBuilder,
      logger: this.logger,
    });

    if (!key) {
      const identifier = id ? `ID ${id}` : `type ${type} and value ${value}`;
      throw new NotFoundException(
        `AccessKey with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: key };
  }
}
