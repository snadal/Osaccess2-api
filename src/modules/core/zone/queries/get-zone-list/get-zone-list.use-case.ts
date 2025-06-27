import { Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Zone } from '../../entities/zone.entity';
import { GetZoneListDto } from './get-zone-list.dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
  ZONE_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetZoneListUseCase {
  constructor(private readonly repositoryService: RepositoryService) {}

  async execute(getZoneListDto: GetZoneListDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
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
      } = getZoneListDto;

      // REPOSITORY

      const ZoneListRepository: Repository<Zone> =
        await this.repositoryService.getRepository(Zone);

      // QUERY BUILDER

      const queryBuilder = ZoneListRepository.createQueryBuilder('Zone');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('Zone.id IN (:...ids)', { ids });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Zone.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER

      if (createdAtStart) {
        queryBuilder.andWhere('Zone.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('Zone.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Zone.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Zone.id')) {
          queryBuilder.addSelect('Zone.id');
        }

        if (
          !selectedFields.includes(`Zone.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`Zone.${sort}`);
        }
      } else {
        queryBuilder.select('Zone');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Zone.${relation}`, relation);
        }
      }

      if (
        includeNestedChildren &&
        include?.includes(ZONE_ENTITY_INCLUDE_ENUM.FLOORS)
      ) {
        queryBuilder.leftJoinAndSelect('floors.spaces', 'spaces');
        queryBuilder.leftJoinAndSelect('spaces.subSpaces', 'subSpaces');
        queryBuilder.leftJoinAndSelect('subSpaces.lockSlots', 'lockSlots');
      }

      // SORTING

      queryBuilder.orderBy(`Zone.${sort}`, order);

      // PAGINATION

      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // QUERY EXECUTION

      const [data, total] = await queryBuilder.getManyAndCount();

      // RESPONSE

      return {
        data,
        pagination: {
          resource: 'zone',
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
