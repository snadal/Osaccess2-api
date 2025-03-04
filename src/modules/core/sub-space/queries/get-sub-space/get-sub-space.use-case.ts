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
      //console.log('GetSubSpaceUseCase with getSubSpaceDto:', getSubSpaceDto);

      // Descructure DTO fields.
      const { id, type, name, fields, include, status } = getSubSpaceDto;

      // Retrieve the SubSpace repository dynamically.
      const SubSpaceRepository: Repository<SubSpace> =
        await this.tenantRepositoryService.getRepository(SubSpace);

      // Create a QueryBuilder from the repository.
      const queryBuilder = SubSpaceRepository.createQueryBuilder('SubSpace');

      // Apply filters for identifier (id, name, or type and index).
      if (id) {
        queryBuilder.where('SubSpace.id = :id', { id });
      } else if (name) {
        queryBuilder.where(' SubSpace.name = :name', { name });
      } else if (type && name) {
        queryBuilder.where('SubSpace.type = :type AND SubSpace.name = :name', {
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
        queryBuilder.andWhere('SubSpace.status IN (:...statuses)', {
          statuses,
        });
      } else {
        queryBuilder.andWhere('SubSpace.status = :status', {
          status: 'active',
        });
      }

      // Select specific fields (if specified).
      if (fields && fields.length > 0) {
        const selectedFields = fields
          .split(',')
          .map(field => `SubSpace.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure id are always included.
        if (!selectedFields.includes('SubSpace.id')) {
          queryBuilder.addSelect('SubSpace.id');
        }
      } else {
        queryBuilder.select('SubSpace');
      }

      // Include relations (if specified).
      if (include && include.length > 0) {
        const includedRelations = include.split(',');

        // Handle relations with leftJoinAndSelect or similar if needed.
        if (includedRelations.includes('space')) {
          queryBuilder.leftJoinAndSelect('SubSpace.space', 'space');
        }
        if (includedRelations.includes('lock-slots')) {
          queryBuilder.leftJoinAndSelect('SubSpace.lockSlots', 'lockSlots');
        }
      }

      // Execute the query and retrieve the Subspace.
      const subspace = await queryBuilder.getOne();

      // Check if the Subspace was found.
      if (!subspace) {
        throw new NotFoundException(
          `SubSpace not found. Please provide a valid identifier.`,
        );
      }

      // Return the Subspace.
      return subspace;
    } catch (error) {
      throw error;
    }
  }
}
