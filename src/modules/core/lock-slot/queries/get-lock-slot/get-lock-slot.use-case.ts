import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { LockSlot } from '../../entities/lock-slot.entity';
import { GetLockSlotDto } from './get-lock-slot.dto';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getLockSlotDto: GetLockSlotDto): Promise<LockSlot> {
    try {
      //console.log('GetLockSlotUseCase with getLockSlotDto:', getLockSlotDto);

      // Descructure DTO fields.
      const { id, name, fields, include, status } = getLockSlotDto;

      // Retrieve the LockSlot repository dynamically.
      const LockSlotRepository: Repository<LockSlot> =
        await this.tenantRepositoryService.getRepository(LockSlot);

      // Create a QueryBuilder from the repository.
      const queryBuilder = LockSlotRepository.createQueryBuilder('LockSlot');

      // Apply filters for identifier (id or name).
      if (id) {
        queryBuilder.where('LockSlot.id = :id', { id });
      } else if (name) {
        queryBuilder.where(' LockSlot.name = :name', { name });
      } else {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id or name.',
        );
      }

      // Filter by status (default to 'active' if not provided).
      if (status && status.length > 0) {
        const statuses = status.split(',');
        queryBuilder.andWhere('LockSlot.status IN (:...statuses)', {
          statuses,
        });
      } else {
        queryBuilder.andWhere('LockSlot.status = :status', {
          status: 'active',
        });
      }

      // Select specific fields (if specified).
      if (fields && fields.length > 0) {
        const selectedFields = fields
          .split(',')
          .map(field => `LockSlot.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure id are always included.
        if (!selectedFields.includes('LockSlot.id')) {
          queryBuilder.addSelect('LockSlot.id');
        }
      } else {
        queryBuilder.select('LockSlot');
      }

      // Include relations (if specified).
      if (include && include.length > 0) {
        const includedRelations = include.split(',');

        // Handle relations with leftJoinAndSelect or similar if needed.
        if (includedRelations.includes('sub-space')) {
          queryBuilder.leftJoinAndSelect('LockSlot.subSpace', 'subSpace');
        }
        if (includedRelations.includes('lock')) {
          queryBuilder.leftJoinAndSelect('LockSlot.lock', 'lock');
        }
      }

      // Execute the query and retrieve the LockSlot.
      const lockSlot = await queryBuilder.getOne();

      // Check if the LockSlot was found.
      if (!lockSlot) {
        throw new NotFoundException(
          `LockSlot not found. Please provide a valid identifier.`,
        );
      }

      // Return the LockSlot.
      return lockSlot;
    } catch (error) {
      throw error;
    }
  }
}
