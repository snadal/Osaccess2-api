import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Lock } from '../../entities/lock.entity';
import { GetLockDto } from './get-lock.dto';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetLockUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getLockDto: GetLockDto): Promise<Lock> {
    try {
      //console.log('GetLockUseCase with getLockDto:', getLockDto);

      // Descructure DTO fields.
      const { id, type, alias, externalId, fields, include, status, ...rest } =
        getLockDto;

      // Retrieve the Lock repository dynamically.
      const LockRepository: Repository<Lock> =
        await this.tenantRepositoryService.getRepository(Lock);

      // Create a QueryBuilder from the repository.
      const queryBuilder = LockRepository.createQueryBuilder('Lock');

      // Apply filters for identifier (id or alias).
      if (id) {
        queryBuilder.where('Lock.id = :id', { id });
      } else if (alias) {
        queryBuilder.where('Lock.alias = :alias', { alias });
      } else if (externalId) {
        queryBuilder.where('Lock.externalId = :externalId', { externalId });
      } else {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id or alias.',
        );
      }

      // Filter by status (default to 'active' if not provided).
      if (status && status.length > 0) {
        const statuses = status.split(',');
        queryBuilder.andWhere('Lock.status IN (:...statuses)', {
          statuses,
        });
      } else {
        queryBuilder.andWhere('Lock.status = :status', {
          status: 'active',
        });
      }

      // Select specific fields (if specified).
      if (fields && fields.length > 0) {
        const selectedFields = fields.split(',').map(field => `Lock.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure id are always included.
        if (!selectedFields.includes('Lock.id')) {
          queryBuilder.addSelect('Lock.id');
        }
      } else {
        queryBuilder.select('Lock');
      }

      // Include relations (if specified).
      if (include && include.length > 0) {
        const includedRelations = include.split(',');

        // Handle relations with leftJoinAndSelect or similar if needed.
        if (includedRelations.includes('lock-slot')) {
          queryBuilder.leftJoinAndSelect('Lock.lockSlot', 'lockSlot');
        }
      }

      // Execute the query and retrieve the Lock.
      const lock = await queryBuilder.getOne();

      // Check if the Lock was found.
      if (!lock) {
        throw new NotFoundException(
          `Lock not found. Please provide a valid identifier.`,
        );
      }

      // Return the Lock.
      return lock;
    } catch (error) {
      throw error;
    }
  }
}
