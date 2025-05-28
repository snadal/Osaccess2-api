import { Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Block } from '../../entities/block.entity';
import { GetBlockListDto } from './get-block-list.dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetBlockListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getBlockListDto: GetBlockListDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
        types,
        indexes,
        isActive = true,
        fields,
        include,
        createdAtStart,
        createdAtEnd,
        sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
        order = COMMON_PAGINATION_ORDER_ENUM.ASC,
        limit = 10,
        page = 1,
      } = getBlockListDto;

      // REPOSITORY

      const blockListRepository: Repository<Block> =
        await this.tenantRepositoryService.getRepository(Block);

      // QUERY BUILDER

      const queryBuilder = blockListRepository.createQueryBuilder('Block');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('Block.id IN (:...ids)', { ids });
      }

      if (types?.length > 0) {
        queryBuilder.andWhere('Block.type IN (:...types)', { types });
      }

      if (indexes?.length > 0) {
        queryBuilder.andWhere('Block.index IN (:...indexes)', { indexes });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Block.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER

      if (createdAtStart) {
        queryBuilder.andWhere('Block.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('Block.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Block.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Block.id')) {
          queryBuilder.addSelect('Block.id');
        }

        if (
          !selectedFields.includes(`Block.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`Block.${sort}`);
        }
      } else {
        queryBuilder.select('Block');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Block.${relation}`, relation);
        }
      }

      // SORTING

      queryBuilder.orderBy(`Block.${sort}`, order);

      // PAGINATION

      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // QUERY EXECUTION

      const [data, total] = await queryBuilder.getManyAndCount();

      // RESPONSE

      return {
        data,
        pagination: {
          resource: 'block',
          total,
          page,
          limit,
          lastPage: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw error;
    }
  }
}
