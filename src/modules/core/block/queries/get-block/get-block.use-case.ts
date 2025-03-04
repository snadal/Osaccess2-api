import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Block } from '../../entities/block.entity';
import { GetBlockDto } from './get-block.dto';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';
import { BLOCK_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetBlockUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getBlockDto: GetBlockDto): Promise<Block> {
    try {
      // DTO VALIDATION.

      //console.log('GetBlockUseCase with getBlockDto:', getBlockDto);

      const { id, type, index, name, fields, include, status, ...rest } =
        getBlockDto;

      // REPOSITORY.

      const BlockRepository: Repository<Block> =
        await this.tenantRepositoryService.getRepository(Block);

      // QUERY BUILDER.

      const queryBuilder = BlockRepository.createQueryBuilder('Block');

      // FILTERS.

      // Apply filters for identifier (id, name, or type and index).
      if (id) {
        queryBuilder.where('Block.id = :id', { id });
      } else if (name) {
        queryBuilder.where(' Block.name = :name', { name });
      } else if (type && index) {
        queryBuilder.where('Block.type = :type AND Block.index = :index', {
          type,
          index,
        });
      } else {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id, name, or type and index.',
        );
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

      // OPTIONS.

      // Select fields.
      if (fields && fields.length > 0) {
        const selectedFields = fields.map(field => `Block.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure 'id' is always included.
        if (!selectedFields.includes('Block.id')) {
          queryBuilder.addSelect('Block.id');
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
            `Invalid include field. Allowed values are 'spaces', 'sub-spaces', 'permissions', 'methods', 'key', or 'access'.`,
          );
        }

        if (include.includes(BLOCK_ENTITY_INCLUDE_ENUM.SPACES)) {
          queryBuilder.leftJoinAndSelect('Block.blockASpaces', 'blockASpaces');
          queryBuilder.leftJoinAndSelect('Block.blockBSpaces', 'blockBSpaces');
        }
        // sub-spaces
        // permissions
        // methods
        // key
        // access
      }

      // QUERY EXECUTION.

      const block = await queryBuilder.getOne();

      // RESPONSE.

      if (!block) {
        throw new NotFoundException(
          `Block not found. Please provide a valid identifier.`,
        );
      }

      return block;
    } catch (error) {
      throw error;
    }
  }
}
