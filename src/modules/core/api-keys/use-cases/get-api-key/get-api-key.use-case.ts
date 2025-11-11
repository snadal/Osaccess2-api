import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ApiKey } from 'src/modules/core/api-keys/entities/api-keys.entity';
import { GetApiKeyDto } from 'src/modules/core/api-keys/use-cases/get-api-key/get-api-key.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetApiKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getApiKeyDto: GetApiKeyDto,
  ): Promise<CommonSingleResponseDto<ApiKey>> {
    // INPUT DESTRUCTURING
    const { id, key, name, includeDeleted, fields, includeRelations } =
      getApiKeyDto;

    // INPUT VALIDATION
    // At least one of id, key, or name must be provided
    if (!id && !key && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id, key, or name.',
      );
    }

    // REPOSITORY
    const apiKeyRepository: Repository<ApiKey> =
      await this.repositoryService.getRepository(ApiKey);

    // BUILD QUERY
    const queryBuilder = apiKeyRepository.createQueryBuilder('apiKey');

    // WHERE CONDITIONS
    if (id) {
      queryBuilder.where('apiKey.id = :id', { id });
    } else if (key) {
      queryBuilder.where('apiKey.key = :key', { key });
    } else if (name) {
      queryBuilder.where('apiKey.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'apiKey',
      includeDeleted,
    });

    // FIELD SELECTION
    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: apiKeyRepository,
      alias: 'apiKey',
      fields,
    });

    // INCLUDE RELATIONS
    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: apiKeyRepository,
      alias: 'apiKey',
      relations: includeRelations,
    });

    // QUERY EXECUTION
    const apiKey = await RepositoryUtils.getEntityByQueryBuilder<ApiKey>({
      queryBuilder,
      logger: this.logger,
    });

    if (!apiKey) {
      const identifier = id ? `ID ${id}` : key ? `key ${key}` : `name ${name}`;
      throw new NotFoundException(
        `ApiKey with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE
    return { data: apiKey };
  }
}
