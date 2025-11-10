import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { ValidationUtils } from 'src/shared/validation/utils';
import { Repository } from 'typeorm';

import { Method } from '../../entities/method.entity';
import { DeleteMethodDto } from './delete-method.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteMethodUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteMethodDto: DeleteMethodDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteMethodDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const methodRepository: Repository<Method> =
      await this.repositoryService.getRepository(Method);

    // FIND EXISTING MODEL

    const existingMethod = await RepositoryUtils.getEntityByFieldName({
      repository: methodRepository,
      id,
      logger: this.logger,
    });

    // SOFT DELETE MODEL

    if (existingMethod.isActive) {
      existingMethod.isActive = false;
      await RepositoryUtils.save({
        repository: methodRepository,
        entity: existingMethod,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE

    return { data: { message: 'Method deleted successfully' } };
  }
}
