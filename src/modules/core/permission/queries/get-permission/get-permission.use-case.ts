import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Permission } from '../../entities/permission.entity';
import { GetPermissionDto } from './get-permission.dto';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetPermissionUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getPermissionDto: GetPermissionDto): Promise<Permission> {
    try {
      // DTO VALIDATION.

      //console.log('GetPermissionUseCase with getPermissionDto:', getPermissionDto);

      // Descructure DTO fields.
      const { id, fields, include, status } = getPermissionDto;

      // Retrieve the Permission repository dynamically.
      const PermissionRepository: Repository<Permission> =
        await this.tenantRepositoryService.getRepository(Permission);

      // Create a QueryBuilder from the repository.
      const queryBuilder =
        PermissionRepository.createQueryBuilder('Permission');

      // Apply filters for identifier (id).
      if (id) {
        queryBuilder.where('Permission.id = :id', { id });
      } else {
        throw new BadRequestException(
          'No identifier was provided. Please provide a valid identifier.',
        );
      }

      // Filter by status (default to 'active' if not provided).
      if (status && status.length > 0) {
        const statuses = status.split(',');
        queryBuilder.andWhere('Permission.status IN (:...statuses)', {
          statuses,
        });
      } else {
        queryBuilder.andWhere('Permission.status = :status', {
          status: 'active',
        });
      }

      // Select specific fields (if specified).
      if (fields && fields.length > 0) {
        const selectedFields = fields
          .split(',')
          .map(field => `Permission.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure id are always included.
        if (!selectedFields.includes('Permission.id')) {
          queryBuilder.addSelect('Permission.id');
        }
      } else {
        queryBuilder.select('Permission');
      }

      // Include relations (if specified).
      if (include && include.length > 0) {
        const includedRelations = include.split(',');

        // Handle relations with leftJoinAndSelect or similar if needed.
        if (includedRelations.includes('user-creator')) {
          queryBuilder.leftJoinAndSelect(
            'Permission.userCreator',
            'userCreator',
          );
        }
        if (includedRelations.includes('user-owner')) {
          queryBuilder.leftJoinAndSelect('Permission.userOwner', 'userOwner');
        }
        /* if (includedRelations.includes('building')) {
          queryBuilder.leftJoinAndSelect('Permission.building', 'building');
        }
        if (includedRelations.includes('floor')) {
            queryBuilder.leftJoinAndSelect('Permission.floor', 'floor');
        }*/
        if (includedRelations.includes('spaces')) {
          queryBuilder.leftJoinAndSelect('Permission.spaces', 'spaces');
        }
        if (includedRelations.includes('sub-spaces')) {
          queryBuilder.leftJoinAndSelect('Permission.subSpaces', 'subSpaces');
        }
      }

      // Execute the query and retrieve the Permission.
      const permission = await queryBuilder.getOne();

      // Check if the Permission was found.
      if (!permission) {
        throw new NotFoundException(
          `Permission not found. Please provide a valid identifier.`,
        );
      }

      // Return the Permission.
      return permission;
    } catch (error) {
      throw error;
    }
  }
}
