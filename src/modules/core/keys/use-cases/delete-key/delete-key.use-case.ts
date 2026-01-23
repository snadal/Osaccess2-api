import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Key } from '../../entities/key.entity';
import { DeleteKeyDto } from './delete-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(deleteKeyDto: DeleteKeyDto): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteKeyDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const keyRepository: Repository<Key> =
      await this.repositoryService.getRepository(Key);

    // FIND EXISTING MODEL

    const existingKey = await RepositoryUtils.getEntityByFieldName({
      repository: keyRepository,
      id,
      logger: this.logger,
    });

    // SOFT DELETE MODEL

    if (existingKey.isActive) {
      existingKey.isActive = false;
      existingKey.deletedAt = new Date();
      await RepositoryUtils.save({
        repository: keyRepository,
        entity: existingKey,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE

    return { data: { message: 'Key deleted successfully' } };
  }
}
