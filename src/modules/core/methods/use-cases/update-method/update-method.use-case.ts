import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Method } from '../../entities/method.entity';
import { GetMethodUseCase } from '../get-method/get-method.use-case';
import { UpdateMethodDto } from './update-method.dto';

@Injectable({ scope: Scope.REQUEST })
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
    // INPUT DESTRUCTURING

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

    // CHECK THAT THERE IS DATA TO UPDATE
    const { id: _, ...updateData } = updateMethodDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingMethod,
      };
    }

    // REPOSITORY

    const methodRepository: Repository<Method> =
      await this.repositoryService.getRepository(Method);

    // UPDATE

    await RepositoryUtils.update({
      repository: methodRepository,
      criteria: id,
      partialEntity: updateData,
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED METHOD
    const updatedMethodResponse = await this.getMethodUseCase.execute({ id });
    const updated = updatedMethodResponse.data;

    // RESPONSE

    return { data: updated };
  }
}
