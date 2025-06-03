import { Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Space } from '../../entities/space.entity';
import { GetSpaceListDto } from './get-space-list.dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
  SPACE_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetSpaceListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getSpaceListDto: GetSpaceListDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
        types,
        isActive = true,
        fields,
        include,
        includeNestedChildren,
        createdAtStart,
        createdAtEnd,
        sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
        order = COMMON_PAGINATION_ORDER_ENUM.ASC,
        limit = 10,
        page = 1,
      } = getSpaceListDto;

      // REPOSITORY

      const SpaceListRepository: Repository<Space> =
        await this.tenantRepositoryService.getRepository(Space);

      // QUERY BUILDER

      const queryBuilder = SpaceListRepository.createQueryBuilder('Space');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('Space.id IN (:...ids)', { ids });
      }

      if (types?.length > 0) {
        queryBuilder.andWhere('Space.type IN (:...types)', { types });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Space.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER

      if (createdAtStart) {
        queryBuilder.andWhere('Space.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('Space.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Space.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Space.id')) {
          queryBuilder.addSelect('Space.id');
        }

        if (
          !selectedFields.includes(`Space.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`Space.${sort}`);
        }
      } else {
        queryBuilder.select('Space');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Space.${relation}`, relation);
        }
      }

      if (
        includeNestedChildren &&
        include?.includes(SPACE_ENTITY_INCLUDE_ENUM.SUB_SPACES)
      ) {
        queryBuilder.leftJoinAndSelect('subSpaces.lockSlots', 'lockSlots');
        queryBuilder.leftJoinAndSelect('lockSlots.keys', 'keys');
      }

      // SORTING

      queryBuilder.orderBy(`Space.${sort}`, order);

      // PAGINATION

      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // QUERY EXECUTION

      const [data, total] = await queryBuilder.getManyAndCount();

      // RESPONSE

      return {
        data,
        pagination: {
          resource: 'space',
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
