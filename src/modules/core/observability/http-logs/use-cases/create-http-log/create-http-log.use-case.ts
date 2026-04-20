import { Injectable, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils/repository.util';
import { ValidationUtils } from 'src/shared/common/utils/validation.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { HttpLog } from '../../entities/http-log.entity';
import { CreateHttpLogDto } from './create-http-log.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateHttpLogUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    createHttpLogDto: CreateHttpLogDto,
  ): Promise<CommonSingleResponseDto<HttpLog>> {
    // INPUT DESTRUCTURING

    const { method, url, statusCode, responseTime } = createHttpLogDto;

    // INPUT VALIDATION

    // Validate required basic fields using ValidationUtils
    ValidationUtils.validateRequiredFields({
      method,
      url,
      statusCode,
      responseTime,
    });

    // REPOSITORY

    const httpLogRepository: Repository<HttpLog> =
      await this.repositoryService.getRepository(HttpLog);

    // CREATE MODEL

    const createdHttpLogModel = httpLogRepository.create(createHttpLogDto);

    // CALL ELK LOGGER IF ENABLED
    // TODO: Implement ELK logger

    // SAVE NEW MODEL TO DATABASE

    const savedHttpLog = await RepositoryUtils.save({
      repository: httpLogRepository,
      entity: createdHttpLogModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedHttpLog };
  }
}
