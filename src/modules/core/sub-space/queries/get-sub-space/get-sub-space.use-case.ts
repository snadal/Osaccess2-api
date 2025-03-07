import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { SubSpace } from '../../entities/sub-space.entity';
import { GetSubSpaceDto } from './get-sub-space.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetSubSpaceUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getSubSpaceDto: GetSubSpaceDto): Promise<SubSpace> {
    try {
      // Destructure DTO fields
      const { id, type, name, fields, include, status } = getSubSpaceDto;

      // Validate identifier
      if (!id && !name && !(type && name)) {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id, name, or type and name.',
        );
      }

      // Retrieve the SubSpace repository dynamically
      const subSpaceRepository: Repository<SubSpace> =
        await this.tenantRepositoryService.getRepository(SubSpace);

      // Create a QueryBuilder from the repository
      const queryBuilder = subSpaceRepository.createQueryBuilder('subSpace');

      // Apply filters for identifier (id, name, or type + name)
      if (id) {
        queryBuilder.where('subSpace.id = :id', { id });
      }
      if (name) {
        queryBuilder.orWhere('subSpace.name = :name', { name });
      }
      if (type && name) {
        queryBuilder.orWhere(
          'subSpace.type = :type AND subSpace.name = :name',
          {
            type,
            name,
          },
        );
      }

      // Filter by status (default to 'active' if not provided)
      if (status?.length) {
        queryBuilder.andWhere('subSpace.status IN (:...statuses)', {
          statuses: status,
        });
      } else {
        queryBuilder.andWhere('subSpace.status = :status', {
          status: 'active',
        });
      }

      // Select specific fields (if specified)
      if (fields?.length) {
        const selectedFields = fields.map(field => `subSpace.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure 'id' is always included
        if (!selectedFields.includes('subSpace.id')) {
          queryBuilder.addSelect('subSpace.id');
        }
      } else {
        queryBuilder.select('subSpace');
      }

      // Include relations dynamically
      const validRelations = ['space', 'lockSlots'];

      if (include?.length) {
        include.forEach(relation => {
          if (validRelations.includes(relation)) {
            queryBuilder.leftJoinAndSelect(`subSpace.${relation}`, relation);
          }
        });
      }

      // Execute the query and retrieve the SubSpace
      const subSpace = await queryBuilder.getOne();

      // Check if the SubSpace was found
      if (!subSpace) {
        throw new NotFoundException(
          `SubSpace not found. Please provide a valid identifier.`,
        );
      }

      // Return the SubSpace
      return subSpace;
    } catch (error) {
      throw error;
    }
  }
}
