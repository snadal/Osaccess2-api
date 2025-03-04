import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Method } from '../../entities/method.entity';
import { GetMethodDto } from './get-method.dto';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetMethodUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getMethodDto: GetMethodDto): Promise<Method> {
    try {
      // DTO VALIDATION.

      //console.log('GetMethodUseCase with getMethodDto:', getMethodDto);

      // Descructure DTO fields.
      const { id, fields, include, status } = getMethodDto;

      // Retrieve the Method repository dynamically.
      const MethodRepository: Repository<Method> =
        await this.tenantRepositoryService.getRepository(Method);

      // Create a QueryBuilder from the repository.
      const queryBuilder = MethodRepository.createQueryBuilder('Method');

      // Apply filters for identifier (id).
      if (id) {
        queryBuilder.where('Method.id = :id', { id });
      } else {
        throw new BadRequestException(
          'No identifier was provided. Please provide a valid identifier.',
        );
      }

      // Filter by status (default to 'active' if not provided).
      if (status && status.length > 0) {
        const statuses = status.split(',');
        queryBuilder.andWhere('Method.status IN (:...statuses)', {
          statuses,
        });
      } else {
        queryBuilder.andWhere('Method.status = :status', {
          status: 'active',
        });
      }

      // Select specific fields (if specified).
      if (fields && fields.length > 0) {
        const selectedFields = fields
          .split(',')
          .map(field => `Method.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure id are always included.
        if (!selectedFields.includes('Method.id')) {
          queryBuilder.addSelect('Method.id');
        }
      } else {
        queryBuilder.select('Method');
      }

      // Include relations (if specified).
      if (include && include.length > 0) {
        const includedRelations = include.split(',');

        // Handle relations with leftJoinAndSelect or similar if needed.
        if (includedRelations.includes('user-creator')) {
          queryBuilder.leftJoinAndSelect('Method.userCreator', 'userCreator');
        }
        if (includedRelations.includes('user-owner')) {
          queryBuilder.leftJoinAndSelect('Method.userOwner', 'userOwner');
        }
        /* if (includedRelations.includes('building')) {
          queryBuilder.leftJoinAndSelect('Method.building', 'building');
        }
        if (includedRelations.includes('floor')) {
            queryBuilder.leftJoinAndSelect('Method.floor', 'floor');
        }*/
        if (includedRelations.includes('spaces')) {
          queryBuilder.leftJoinAndSelect('Method.spaces', 'spaces');
        }
        if (includedRelations.includes('sub-spaces')) {
          queryBuilder.leftJoinAndSelect('Method.subSpaces', 'subSpaces');
        }
      }

      // Execute the query and retrieve the Method.
      const method = await queryBuilder.getOne();

      // Check if the Method was found.
      if (!method) {
        throw new NotFoundException(
          `Method not found. Please provide a valid identifier.`,
        );
      }

      // Return the Method.
      return method;
    } catch (error) {
      throw error;
    }
  }
}
