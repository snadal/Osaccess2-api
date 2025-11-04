import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils/repository.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { ValidationUtils } from 'src/shared/validation/utils/validation.util';
import { Repository } from 'typeorm';

import { HttpLog } from '../../entities/http-log.entity';
import { CreateHttpLogDto } from './create-http-log.dto';

@Injectable()
export class CreateHttpLogUseCase {
  constructor(
    @InjectRepository(HttpLog)
    private readonly httpLogRepository: Repository<HttpLog>,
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

    // CREATE MODEL

    const createdHttpLogModel = this.httpLogRepository.create(createHttpLogDto);

    // SAVE NEW MODEL TO DATABASE

    const savedHttpLog = await RepositoryUtils.save(
      this.httpLogRepository,
      createdHttpLogModel,
      'creating',
      'HttpLog',
      this.logger,
    );

    // RESPONSE

    return { data: savedHttpLog };
  }
}
