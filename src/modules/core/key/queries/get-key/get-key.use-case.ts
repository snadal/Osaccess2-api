import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Key } from '../../entities/key.entity';
import { GetKeyDto } from './get-key.dto';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class GetKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(getKeyDto: GetKeyDto): Promise<{ data: Key }> {
    try {
      // INPUT DESTRUCTURE

      const { id, type, isActive = true, value, fields, include } = getKeyDto;

      // INPUT VALIDATION

      if (!id && !type && !value) {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id, or type and value.',
        );
      }

      // REPOSITORY

      const keyRepository: Repository<Key> =
        await this.repositoryService.getRepository(Key);

      // QUERY BUILDER

      const queryBuilder = keyRepository.createQueryBuilder('Key');

      // FILTERS

      if (id) {
        queryBuilder.where('Key.id = :id', { id });
      }
      if (type && value) {
        queryBuilder.orWhere('Key.type = :type AND Key.value = :value', {
          type,
          value,
        });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Key.isActive = :isActive', { isActive });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Key.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Key.id')) {
          queryBuilder.addSelect('Key.id');
        }
      } else {
        queryBuilder.select('Key');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Key.${relation}`, relation);
        }
      }

      // QUERY EXECUTION

      const key = await queryBuilder.getOne();

      // RESPONSE

      if (!key) {
        throw new NotFoundException(
          `Key not found. Please provide a valid identifier.`,
        );
      }

      return {
        data: key,
      };
    } catch (error) {
      throw error;
    }
  }
}
