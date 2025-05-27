import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Space } from '../../entities/space.entity';
import { GetSpaceDto } from './get-space.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetSpaceUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getSpaceDto: GetSpaceDto): Promise<Space> {
    try {
      // INPUT DESTRUCTURE

      const { id, type, name, isActive = true, fields, include } = getSpaceDto;

      // INPUT VALIDATION

      if (!id && !name && !(type && name)) {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id, name, or type and name.',
        );
      }

      // REPOSITORY

      const spaceRepository: Repository<Space> =
        await this.tenantRepositoryService.getRepository(Space);

      // QUERY BUILDER

      const queryBuilder = spaceRepository.createQueryBuilder('Space');

      // FILTERS

      if (id) {
        queryBuilder.where('Space.id = :id', { id });
      }
      if (name) {
        queryBuilder.orWhere('Space.name = :name', { name });
      }
      if (type && name) {
        queryBuilder.orWhere('Space.type = :type AND Space.name = :name', {
          type,
          name,
        });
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
          `Space not found. Please provide a valid identifier.`,
        );
      }

      // RESPONSE

      return space;
    } catch (error) {
      throw error;
    }
  }
}
