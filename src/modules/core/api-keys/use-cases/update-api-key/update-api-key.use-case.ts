import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ApiKey } from 'src/modules/core/api-keys/entities/api-keys.entity';
import { GetApiKeyUseCase } from 'src/modules/core/api-keys/use-cases/get-api-key/get-api-key.use-case';
import { UpdateApiKeyDto } from 'src/modules/core/api-keys/use-cases/update-api-key/update-api-key.dto';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable()
export class UpdateApiKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getApiKeyUseCase: GetApiKeyUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateApiKeyDto: UpdateApiKeyDto,
  ): Promise<CommonSingleResponseDto<ApiKey>> {
    // INPUT DESTRUCTURE
    const { id } = updateApiKeyDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING API KEY
    let existingApiKey: ApiKey;
    try {
      const response = await this.getApiKeyUseCase.execute({ id });
      existingApiKey = response.data;
    } catch (error) {
      this.logger.warn('PUT /api-keys', error.message);
      throw new NotFoundException(`Api key not found.`);
    }

    // VALIDATE ISACTIVE STATE
    if (
      updateApiKeyDto.isActive !== undefined &&
      existingApiKey.isActive === updateApiKeyDto.isActive
    ) {
      throw new BadRequestException(
        `Api key is already ${updateApiKeyDto.isActive ? 'active' : 'inactive'}.`,
      );
    }

    // USER VALIDATION
    if (updateApiKeyDto.userId !== undefined) {
      try {
        await this.getUserUseCase.execute({ id: updateApiKeyDto.userId });
      } catch (error) {
        this.logger.warn('PUT /api-keys', error.message);
        throw new NotFoundException(
          `User with id ${updateApiKeyDto.userId} not found.`,
        );
      }
    }

    // CHECK THAT THERE IS DATA TO UPDATE
    const { id: _, ...updateData } = updateApiKeyDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingApiKey,
      };
    }

    // REPOSITORY
    const apiKeyRepository: Repository<ApiKey> =
      await this.repositoryService.getRepository(ApiKey);

    // UPDATE
    const updatedApiKey = await RepositoryUtils.save({
      repository: apiKeyRepository,
      entity: {
        ...existingApiKey,
        ...updateApiKeyDto,
      } as ApiKey,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE
    return {
      data: updatedApiKey,
    };
  }
}
