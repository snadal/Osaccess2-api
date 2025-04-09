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
      // Destructure DTO fields
      const { id, type, name, fields, include } = getSpaceDto;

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
      const queryBuilder = spaceRepository.createQueryBuilder('Space');

      // Apply filters for identifier (id, name, or type + name)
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

      // Filter by isActive (default to 'active' if not provided)

      // Select specific fields (if specified)
      if (fields?.length) {
        const selectedFields = fields.map(field => `Space.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure 'id' is always included
        if (!selectedFields.includes('Space.id')) {
          queryBuilder.addSelect('Space.id');
        }
      } else {
        queryBuilder.select('Space');
      }

      // Include relations dynamically
      const validRelations = ['zone', 'floor', 'subSpaces'];

      if (include?.length) {
        include.forEach(relation => {
          if (validRelations.includes(relation)) {
            queryBuilder.leftJoinAndSelect(`Space.${relation}`, relation);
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
