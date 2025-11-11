import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ApiKey } from 'src/modules/core/api-keys/entities/api-keys.entity';
import { DeleteApiKeyDto } from 'src/modules/core/api-keys/use-cases/delete-api-key/delete-api-key.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class DeleteApiKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteApiKeyDto: DeleteApiKeyDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING
    const { id } = deleteApiKeyDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY
    const apiKeyRepository: Repository<ApiKey> =
      await this.repositoryService.getRepository(ApiKey);

    // FIND EXISTING MODEL
    const existingApiKey = await RepositoryUtils.getEntityByFieldName({
      repository: apiKeyRepository,
      id,
      logger: this.logger,
    });

    // SOFT DELETE MODEL
    if (existingApiKey.isActive) {
      existingApiKey.isActive = false;
      await RepositoryUtils.save({
        repository: apiKeyRepository,
        entity: existingApiKey,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE
    return { data: { message: 'Api key deleted successfully' } };
  }
}
