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
      // Destructure DTO fields
      const { id, type, alias, externalId, fields, include, status } =
        getLockDto;

      // Validate identifier
      if (!id && !alias && !externalId) {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id, alias, or externalId.',
        );
      }

      // Retrieve the Lock repository dynamically
      const lockRepository: Repository<Lock> =
        await this.tenantRepositoryService.getRepository(Lock);

      // Create a QueryBuilder from the repository
      const queryBuilder = lockRepository.createQueryBuilder('lock');

      // Apply filters for identifier (id, alias, or externalId)
      if (id) {
        queryBuilder.where('lock.id = :id', { id });
      }
      if (alias) {
        queryBuilder.orWhere('lock.alias = :alias', { alias });
      }
      if (externalId) {
        queryBuilder.orWhere('lock.externalId = :externalId', { externalId });
      }

      // Filter by status (default to 'active' if not provided)
      if (status?.length) {
        queryBuilder.andWhere('lock.status IN (:...statuses)', {
          statuses: status,
        });
      } else {
        queryBuilder.andWhere('lock.status = :status', { status: 'active' });
      }

      // Select specific fields (if specified)
      if (fields?.length) {
        const selectedFields = fields.map(field => `lock.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure 'id' is always included
        if (!selectedFields.includes('lock.id')) {
          queryBuilder.addSelect('lock.id');
        }
      } else {
        queryBuilder.select('lock');
      }

      // Include relations dynamically
      const validRelations = ['lockSlot'];

      if (include?.length) {
        include.forEach(relation => {
          if (validRelations.includes(relation)) {
            queryBuilder.leftJoinAndSelect(`lock.${relation}`, relation);
          }
        });
      }

      // Execute the query and retrieve the Lock
      const lock = await queryBuilder.getOne();

      // Check if the Lock was found
      if (!lock) {
        throw new NotFoundException(
          `Lock not found. Please provide a valid identifier.`,
        );
      }

      // Return the Lock
      return lock;
    } catch (error) {
      throw error;
    }
  }
}
