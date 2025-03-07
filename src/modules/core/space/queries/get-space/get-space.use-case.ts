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
      // Destructure DTO fields
      const { id, type, name, fields, include, status } = getSpaceDto;

      // Validate identifier
      if (!id && !name && !(type && name)) {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id, name, or type and name.',
        );
      }

      // Retrieve the Space repository dynamically
      const spaceRepository: Repository<Space> =
        await this.tenantRepositoryService.getRepository(Space);

      // Create a QueryBuilder from the repository
      const queryBuilder = spaceRepository.createQueryBuilder('space');

      // Apply filters for identifier (id, name, or type + name)
      if (id) {
        queryBuilder.where('space.id = :id', { id });
      }
      if (name) {
        queryBuilder.orWhere('space.name = :name', { name });
      }
      if (type && name) {
        queryBuilder.orWhere('space.type = :type AND space.name = :name', {
          type,
          name,
        });
      }

      // Filter by status (default to 'active' if not provided)
      if (status?.length) {
        queryBuilder.andWhere('space.status IN (:...statuses)', {
          statuses: status,
        });
      } else {
        queryBuilder.andWhere('space.status = :status', { status: 'active' });
      }

      // Select specific fields (if specified)
      if (fields?.length) {
        const selectedFields = fields.map(field => `space.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure 'id' is always included
        if (!selectedFields.includes('space.id')) {
          queryBuilder.addSelect('space.id');
        }
      } else {
        queryBuilder.select('space');
      }

      // Include relations dynamically
      const validRelations = ['zone', 'floor', 'subSpaces'];

      if (include?.length) {
        include.forEach(relation => {
          if (validRelations.includes(relation)) {
            queryBuilder.leftJoinAndSelect(`space.${relation}`, relation);
          }
        });
      }

      // Execute the query and retrieve the Space
      const space = await queryBuilder.getOne();

      // Check if the Space was found
      if (!space) {
        throw new NotFoundException(
          `Space not found. Please provide a valid identifier.`,
        );
      }

      // Return the Space
      return space;
    } catch (error) {
      throw error;
    }
  }
}
