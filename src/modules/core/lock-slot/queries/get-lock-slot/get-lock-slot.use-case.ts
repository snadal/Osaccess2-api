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
      // Destructure DTO fields
      const { id, name, fields, include, status } = getLockSlotDto;

      // Validate identifier
      if (!id && !name) {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id or name.',
        );
      }

      // Retrieve the LockSlot repository dynamically
      const lockSlotRepository: Repository<LockSlot> =
        await this.tenantRepositoryService.getRepository(LockSlot);

      // Create a QueryBuilder from the repository
      const queryBuilder = lockSlotRepository.createQueryBuilder('lockSlot');

      // Apply filters for identifier (id or name)
      if (id) {
        queryBuilder.where('lockSlot.id = :id', { id });
      }
      if (name) {
        queryBuilder.orWhere('lockSlot.name = :name', { name });
      }

      // Filter by status (default to 'active' if not provided)
      if (status?.length) {
        queryBuilder.andWhere('lockSlot.status IN (:...statuses)', {
          statuses: status,
        });
      } else {
        queryBuilder.andWhere('lockSlot.status = :status', {
          status: 'active',
        });
      }

      // Select specific fields (if specified)
      if (fields?.length) {
        const selectedFields = fields.map(field => `lockSlot.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure 'id' is always included
        if (!selectedFields.includes('lockSlot.id')) {
          queryBuilder.addSelect('lockSlot.id');
        }
      } else {
        queryBuilder.select('lockSlot');
      }

      // Include relations dynamically
      const validRelations = ['subSpace', 'lock'];

      if (include?.length) {
        include.forEach(relation => {
          if (validRelations.includes(relation)) {
            queryBuilder.leftJoinAndSelect(`lockSlot.${relation}`, relation);
          }
        });
      }

      // Execute the query and retrieve the LockSlot
      const lockSlot = await queryBuilder.getOne();

      // Check if the LockSlot was found
      if (!lockSlot) {
        throw new NotFoundException(
          `LockSlot not found. Please provide a valid identifier.`,
        );
      }

      // Return the LockSlot
      return lockSlot;
    } catch (error) {
      throw error;
    }
  }
}
