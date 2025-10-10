import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Method } from 'src/modules/core/method/entities/method.entity';
import { GetMethodDto } from 'src/modules/core/method/queries/get-method/get-method.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetMethodUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(getMethodDto: GetMethodDto): Promise<{ data: Method }> {
    // INPUT DESTRUCTURE

    const { id, isActive = true, fields, include } = getMethodDto;

    // INPUT VALIDATION
    if (!id) {
      throw new BadRequestException(
        `No identifier was provided. Please provide a valid identifier. `,
      );
    }

    // REPOSITORY

    const methodRepository: Repository<Method> =
      await this.repositoryService.getRepository(Method);

    // QUERY BUILDER

    const queryBuilder = methodRepository.createQueryBuilder('Method');

    // FILTERS
    if (id) {
      queryBuilder.where('Method.id = :id', { id });
    }
    if (isActive !== undefined) {
      queryBuilder.andWhere('Method.isActive = :isActive', { isActive });
    }

    // FIELDS
    if (fields?.length > 0) {
      const selectedFields = fields.map(field => `Method.${field}`);
      queryBuilder.select(selectedFields);
      if (!selectedFields.includes('Method.id')) {
        queryBuilder.addSelect('Method.id');
      }
    } else {
      queryBuilder.select('Method');
    }

    // RELATIONS
    if (include?.length > 0) {
      for (const relation of include) {
        queryBuilder.leftJoinAndSelect(`Method.${relation}`, relation);
      }
    }

    // QUERY EXECUTION

    const method = await queryBuilder.getOne();
    if (!method) {
      throw new NotFoundException(
        `Method not found. Please provide a valid identifier. `,
      );
    }

    // RESPONSE

    return {
      data: method,
    };
  }
}
