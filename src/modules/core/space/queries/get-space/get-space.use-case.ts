import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Space } from '../../entities/space.entity';
import { GetSpaceDto } from './get-space.dto';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class GetSpaceUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(getSpaceDto: GetSpaceDto): Promise<Space> {
    try {
      // INPUT DESTRUCTURE

      const { id, type, code, isActive = true, fields, include } = getSpaceDto;

      // INPUT VALIDATION

      if (!id && !code && !(type && code)) {
        throw new BadRequestException(
          `No identifier was provided. Please provide either id, code, or type and code. ${this.request.requestId}`,
        );
      }

      // REPOSITORY

      const spaceRepository: Repository<Space> =
        await this.repositoryService.getRepository(Space);

      // QUERY BUILDER

      const queryBuilder = spaceRepository.createQueryBuilder('Space');

      // FILTERS

      if (id) {
        queryBuilder.where('Space.id = :id', { id });
      }

      if (code) {
        if (type) {
          queryBuilder.orWhere('Space.type = :type AND Space.code = :code', {
            type,
            code,
          });
        } else {
          queryBuilder.orWhere('Space.code = :code', { code });
        }
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Space.isActive = :isActive', { isActive });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Space.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Space.id')) {
          queryBuilder.addSelect('Space.id');
        }
      } else {
        queryBuilder.select('Space');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Space.${relation}`, relation);
        }
      }

      // QUERY EXECUTION

      const space = await queryBuilder.getOne();

      if (!space) {
        throw new NotFoundException(
          `Space not found. Please provide a valid identifier. ${this.request.requestId}`,
        );
      }

      // RESPONSE

      return space;
    } catch (error) {
      throw error;
    }
  }
}
