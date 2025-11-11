import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ApiKey } from 'src/modules/core/api-keys/entities/api-keys.entity';
import { CreateApiKeyDto } from 'src/modules/core/api-keys/use-cases/create-api-key/create-api-key.dto';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class CreateApiKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(
    createApiKeyDto: CreateApiKeyDto,
  ): Promise<CommonSingleResponseDto<ApiKey>> {
    // INPUT DESTRUCTURING
    const { key, name, description, permissions, userId } = createApiKeyDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({
      key,
    });

    // REPOSITORY
    const apiKeyRepository: Repository<ApiKey> =
      await this.repositoryService.getRepository(ApiKey);

    // CONFLICT VALIDATION BY FIELD
    await RepositoryUtils.checkConflictByFieldName({
      repository: apiKeyRepository,
      value: key,
      fieldName: 'key',
      logger: this.logger,
    });

    // RELATIONS VALIDATION
    let user = null;
    if (userId) {
      try {
        const userResponse = await this.getUserUseCase.execute({ id: userId });
        user = userResponse.data;
      } catch (error) {
        this.logger.warn('POST /api-keys', error.message);
        throw new NotFoundException(`User with id ${userId} not found.`);
      }
    }

    // CREATE MODEL
    const createdApiKeyModel = apiKeyRepository.create({
      key,
      name,
      description,
      permissions,
      user: user || undefined,
    });

    // SAVE NEW MODEL TO DATABASE
    const savedApiKey = await RepositoryUtils.save({
      repository: apiKeyRepository,
      entity: createdApiKeyModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE
    return { data: savedApiKey };
  }
}
