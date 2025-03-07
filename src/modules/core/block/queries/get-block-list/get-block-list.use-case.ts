import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Block } from '../../entities/block.entity';
import { GetBlockListDto } from './get-block-list.dto';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';
import { BLOCK_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetBlockListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getBlockListDto: GetBlockListDto): Promise<Block[]> {
    try {
      // DTO VALIDATION.

      //console.log('GetBlockListUseCase with getBlockListDto:', getBlockListDto);

      const {
        ids,
        types,
        indexes,
        status,
        search,
        startDate,
        endDate,
        fields,
        include,
        sort = 'id',
        order = 'asc',
        limit = 10,
        page = 1,
        ...rest
      } = getBlockListDto;

      // REPOSITORY.

      const BlockListRepository: Repository<Block> =
        await this.tenantRepositoryService.getRepository(Block);

      // QUERY BUILDER.

      const queryBuilder = BlockListRepository.createQueryBuilder('Block');

      // FILTERS.

      // ID filter.
      if (ids && ids.length > 0) {
        queryBuilder.andWhere('Block.id IN (:...ids)', { ids });
      }

      // Type filter.
      if (types && types.length > 0) {
        queryBuilder.andWhere('Block.type IN (:...types)', { types });
      }

      // Index filter.
      if (indexes && indexes.length > 0) {
        queryBuilder.andWhere('Block.index IN (:...indexes)', { indexes });
      }

      // Status filter.
      if (status && status.length > 0) {
        const statuses = status.split(',').map(s => s.trim().toLowerCase());
        const validStatuses = ['all', 'active', 'inactive'];

        if (statuses.some(s => !validStatuses.includes(s))) {
          throw new BadRequestException(
            "Invalid status provided. Allowed values are 'all', 'active', or 'inactive'.",
          );
        }

        if (!statuses.includes('all')) {
          queryBuilder.andWhere('Block.status IN (:...statuses)', { statuses });
        }
      } else {
        queryBuilder.andWhere('Block.status = :status', { status: 'active' });
      }

      // Search filter.
      if (search) {
        queryBuilder.andWhere(
          '(Block.name ILIKE  :search OR Block.description ILIKE  :search)',
          { search: `%${search}%` },
        );
      }

      // Date range filter.
      if (startDate) {
        queryBuilder.andWhere('Block.createdAt >= :startDate', { startDate });
      }
      if (endDate) {
        queryBuilder.andWhere('Block.createdAt <= :endDate', { endDate });
      }

      // OPTIONS.

      // Select fields.
      if (fields && fields.length > 0) {
        const selectedFields = fields.map(field => `Block.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure 'id' is always included.
        if (!selectedFields.includes('Block.id')) {
          queryBuilder.addSelect('Block.id');
        }

        // Always include the type column (if not already included).
        if (!selectedFields.includes('Block.type')) {
          queryBuilder.addSelect('Block.type');
        }

        // Always include the sort column (if not already included).
        if (!selectedFields.includes(`Block.${sort}`)) {
          queryBuilder.addSelect(`Block.${sort}`);
        }
      } else {
        queryBuilder.select('Block');
      }

      // Include related entities.
      if (include && include.length > 0) {
        if (
          !include.includes(BLOCK_ENTITY_INCLUDE_ENUM.SPACES) &&
          !include.includes(BLOCK_ENTITY_INCLUDE_ENUM.SUB_SPACES) &&
          !include.includes(BLOCK_ENTITY_INCLUDE_ENUM.PERMISSIONS) &&
          !include.includes(BLOCK_ENTITY_INCLUDE_ENUM.METHODS) &&
          !include.includes(BLOCK_ENTITY_INCLUDE_ENUM.KEYS) &&
          !include.includes(BLOCK_ENTITY_INCLUDE_ENUM.ACCESS)
        ) {
          throw new BadRequestException(
            `Invalid include field. Allowed values are 'spaces', 'sub-paces', 'permissions', 'methods', 'key', or 'access'.`,
          );
        }

        if (include.includes(BLOCK_ENTITY_INCLUDE_ENUM.SPACES)) {
          queryBuilder.leftJoinAndSelect('Block.zoneSpaces', 'zoneSpaces');
          queryBuilder.leftJoinAndSelect('Block.floorSpaces', 'floorSpaces');
        }
        // sub-spaces
        // permissions
        // methods
        // key
        // access
      }

      // Sorting.
      const validSortFields = ['id', 'name', 'createdAt', 'updatedAt'];
      if (!validSortFields.includes(sort)) {
        throw new BadRequestException(
          `Invalid sort field. Allowed values are ${validSortFields.join(', ')}`,
        );
      }

      const validOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
      queryBuilder.orderBy(`Block.${sort}`, validOrder);

      // Pagination.
      const pageSize = Math.max(1, Number(limit));
      const pageNumber = Math.max(1, Number(page));

      queryBuilder.skip((pageNumber - 1) * pageSize).take(pageSize);

      // QUERY EXECUTION.

      const blockLists = await queryBuilder.getMany();

      // RESPONSE.

      if (!blockLists.length) {
        throw new NotFoundException(
          `No blocks found matching the given criteria.`,
        );
      }

      // ID validation.
      if (ids && ids.length > 0) {
        const foundIds = new Set(blockLists.map(block => block.id));
        const missingIds = ids
          .map(Number)
          .filter(requestedId => !foundIds.has(requestedId));

        if (missingIds.length > 0) {
          throw new NotFoundException(
            `Some Blocks were not found. Missing IDs: ${missingIds.join(', ')}`,
          );
        }
      }

      return blockLists;
    } catch (error) {
      throw error;
    }
  }
}
