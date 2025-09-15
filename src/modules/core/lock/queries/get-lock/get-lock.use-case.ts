import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Lock } from '../../entities/lock.entity';
import { GetLockDto } from './get-lock.dto';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { REQUEST } from '@nestjs/core';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class GetLockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(getLockDto: GetLockDto): Promise<{ data: Lock }> {
    try {
      // INPUT DESTRUCTURE

      const {
        id,
        //type,
        alias,
        externalId,
        isActive = true,
        fields,
        include,
      } = getLockDto;

      // INPUT VALIDATION

      if (!id && !alias && !externalId) {
        throw new BadRequestException(
          `No identifier was provided. Please provide either id, alias, or externalId. `,
        );
      }

      // REPOSITORY

      const lockRepository: Repository<Lock> =
        await this.repositoryService.getRepository(Lock);

      // QUERY BUILDER

      const queryBuilder = lockRepository.createQueryBuilder('Lock');

      // FILTERS

      if (id) {
        queryBuilder.where('Lock.id = :id', { id });
      }
      if (alias) {
        queryBuilder.orWhere('Lock.alias = :alias', { alias });
      }
      if (externalId) {
        queryBuilder.orWhere('Lock.externalId = :externalId', { externalId });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Lock.isActive = :isActive', { isActive });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Lock.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Lock.id')) {
          queryBuilder.addSelect('Lock.id');
        }
      } else {
        queryBuilder.select('Lock');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Lock.${relation}`, relation);
        }
      }

      // QUERY EXECUTION
      const lock = await queryBuilder.getOne();

      if (!lock) {
        throw new NotFoundException(
          `Lock not found. Please provide a valid identifier. `,
        );
      }

      // RESPONSE

      return {
        data: lock,
      };
    } catch (error) {
      throw error;
    }
  }
}
