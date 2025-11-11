import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Method } from '../../entities/method.entity';
import { GetMethodDto } from './get-method.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetMethodUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getMethodDto: GetMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    // INPUT DESTRUCTURING

    const { id, includeDeleted, fields, includeRelations } = getMethodDto;

    // INPUT VALIDATION

    if (!id) {
      throw new BadRequestException(
        'Missing required fields. Please provide id.',
      );
    }

    // REPOSITORY

    const methodRepository: Repository<Method> =
      await this.repositoryService.getRepository(Method);

    // BUILD QUERY

    const queryBuilder = methodRepository.createQueryBuilder('method');

    // WHERE CONDITIONS

    queryBuilder.where('method.id = :id', { id });

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'method',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: methodRepository,
      alias: 'method',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: methodRepository,
      alias: 'method',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const method = await RepositoryUtils.getEntityByQueryBuilder<Method>({
      queryBuilder,
      logger: this.logger,
    });

    if (!method) {
      throw new NotFoundException(
        `Method with ID ${id} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: method };
  }
}
