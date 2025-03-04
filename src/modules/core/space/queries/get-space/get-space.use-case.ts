import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Space } from '../../entities/space.entity';
import { GetSpaceDto } from './get-space.dto';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetSpaceUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getSpaceDto: GetSpaceDto): Promise<Space> {
    try {
      //console.log('GetSpaceUseCase with getSpaceDto:', getSpaceDto);

      // Descructure DTO fields.
      const { id, type, name, fields, include, status } = getSpaceDto;

      // Retrieve the Space repository dynamically.
      const SpaceRepository: Repository<Space> =
        await this.tenantRepositoryService.getRepository(Space);

      // Create a QueryBuilder from the repository.
      const queryBuilder = SpaceRepository.createQueryBuilder('Space');

      // Apply filters for identifier (id, name, or type and index).
      if (id) {
        queryBuilder.where('Space.id = :id', { id });
      } else if (name) {
        queryBuilder.where(' Space.name = :name', { name });
      } else if (type && name) {
        queryBuilder.where('Space.type = :type AND Space.name = :name', {
          type,
          name,
        });
      } else {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id, name, or type and index.',
        );
      }

      // Filter by status (default to 'active' if not provided).
      if (status && status.length > 0) {
        const statuses = status.split(',');
        queryBuilder.andWhere('Space.status IN (:...statuses)', { statuses });
      } else {
        queryBuilder.andWhere('Space.status = :status', { status: 'active' });
      }

      // Select specific fields (if specified).
      if (fields && fields.length > 0) {
        const selectedFields = fields.split(',').map(field => `Space.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure id are always included.
        if (!selectedFields.includes('Space.id')) {
          queryBuilder.addSelect('Space.id');
        }
      } else {
        queryBuilder.select('Space');
      }

      // Include relations (if specified).
      if (include && include.length > 0) {
        const includedRelations = include.split(',');

        // Handle relations with leftJoinAndSelect or similar if needed.
        if (includedRelations.includes('zone')) {
          queryBuilder.leftJoinAndSelect('Space.zone', 'zone');
        }
        if (includedRelations.includes('floor')) {
          queryBuilder.leftJoinAndSelect('Space.floor', 'floor');
        }
        if (includedRelations.includes('subSpaces')) {
          queryBuilder.leftJoinAndSelect('Space.subSpaces', 'subSpaces');
        }
      }

      // Execute the query and retrieve the Space.
      const space = await queryBuilder.getOne();

      // Check if the space was found.
      if (!space) {
        throw new NotFoundException(
          `Space not found. Please provide a valid identifier.`,
        );
      }

      // Return the Space.
      return space;
    } catch (error) {
      throw error;
    }
  }
}
