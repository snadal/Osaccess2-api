import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { ValidationUtils } from 'src/shared/validation/utils/validation.util';
import { Repository } from 'typeorm';

import { Method } from '../../entities/method.entity';
import { GetMethodUseCase } from '../get-method/get-method.use-case';
import { UpdateMethodDto } from './update-method.dto';

@Injectable()
export class UpdateMethodUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getMethodUseCase: GetMethodUseCase,
  ) {}

  async execute(
    updateMethodDto: UpdateMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    // INPUT DESTRUCTURE

    const { id } = updateMethodDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // GET EXISTING METHOD

    let existingMethod: Method;
    try {
      const response = await this.getMethodUseCase.execute({ id });
      existingMethod = response.data;
    } catch (error) {
      this.logger.warn('PUT /methods', error.message);
      throw new NotFoundException(`Method not found.`);
    }

    // VALIDATE DATES

    ValidationUtils.validateDateRange(
      updateMethodDto.validFrom,
      updateMethodDto.validTo,
    );

    // REPOSITORY

    const methodRepository: Repository<Method> =
      await this.repositoryService.getRepository(Method);

    // UPDATE

    const updatedMethod = await RepositoryUtils.save({
      repository: methodRepository,
      entity: {
        ...existingMethod,
        ...updateMethodDto,
      } as Method,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: updatedMethod };
  }
}
