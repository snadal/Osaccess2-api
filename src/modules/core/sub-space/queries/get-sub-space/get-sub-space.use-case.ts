import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { SubSpace } from '../../entities/sub-space.entity';
import { GetSubSpaceDto } from './get-sub-space.dto';
import { REQUEST } from '@nestjs/core';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class GetSubSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(getSubSpaceDto: GetSubSpaceDto): Promise<{ data: SubSpace }> {
    try {
      // INPUT DESTRUCTURE

      const {
        id,
        type,
        name,
        isActive = true,
        fields,
        include,
      } = getSubSpaceDto;

      // INPUT VALIDATION

      if (!id && !name && !(type && name)) {
        throw new BadRequestException(
          `No identifier was provided. Please provide either id, name, or type and name.`,
        );
      }

      // REPOSITORY

      const subSpaceRepository: Repository<SubSpace> =
        await this.repositoryService.getRepository(SubSpace);

      // QUERY BUILDER

      const queryBuilder = subSpaceRepository.createQueryBuilder('SubSpace');

      // FILTERS

      if (id) {
        queryBuilder.where('SubSpace.id = :id', { id });
      }
      if (name) {
        queryBuilder.orWhere('SubSpace.name = :name', { name });
      }
      if (type && name) {
        queryBuilder.orWhere(
          'SubSpace.type = :type AND SubSpace.name = :name',
          {
            type,
            name,
          },
        );
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('SubSpace.isActive = :isActive', { isActive });
      }

      // FIELDS

      if (fields?.length) {
        const selectedFields = fields.map(field => `SubSpace.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('SubSpace.id')) {
          queryBuilder.addSelect('SubSpace.id');
        }
      } else {
        queryBuilder.select('SubSpace');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`SubSpace.${relation}`, relation);
        }
      }

      // QUERY EXECUTION

      const subSpace = await queryBuilder.getOne();

      if (!subSpace) {
        throw new NotFoundException(
          `SubSpace not found. Please provide a valid identifier.`,
        );
      }

      // RESPONSE

      return {
        data: subSpace,
      };
    } catch (error) {
      throw error;
    }
  }
}
