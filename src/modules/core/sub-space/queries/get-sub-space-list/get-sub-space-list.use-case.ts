import { Injectable, Scope } from '@nestjs/common';
import { GetSubSpaceListDto } from './get-sub-space-list.dto';
import { SubSpace } from '../../entities/sub-space.entity';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/lib/constants/enum.constant';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetSubSpaceListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getSubSpaceListDto: GetSubSpaceListDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
        spaceIds,
        types,
        isActive = true,
        fields,
        include,
        createdAtStart,
        createdAtEnd,
        sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
        order = COMMON_PAGINATION_ORDER_ENUM.ASC,
        limit = 10,
        page = 1,
      } = getSubSpaceListDto;

      // REPOSITORY

      const subSpaceListRepository: Repository<SubSpace> =
        await this.tenantRepositoryService.getRepository(SubSpace);

      // QUERY BUILDER

      const queryBuilder =
        subSpaceListRepository.createQueryBuilder('SubSpace');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('SubSpace.id IN (:...ids)', { ids });
      }

      if (spaceIds?.length > 0) {
        queryBuilder.andWhere('SubSpace.spaceId IN (:...spaceIds)', {
          spaceIds,
        });
      }

      if (types?.length > 0) {
        queryBuilder.andWhere('SubSpace.type IN (:...types)', { types });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('SubSpace.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER

      if (createdAtStart) {
        queryBuilder.andWhere('SubSpace.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('SubSpace.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `SubSpace.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('SubSpace.id')) {
          queryBuilder.addSelect('SubSpace.id');
        }

        if (
          !selectedFields.includes(`SubSpace.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`SubSpace.${sort}`);
        }
      } else {
        queryBuilder.select('SubSpace');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`SubSpace.${relation}`, relation);
        }
      }

      // SORTING

      queryBuilder.orderBy(`SubSpace.${sort}`, order);

      // PAGINATION

      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // QUERY EXECUTION

      const [data, total] = await queryBuilder.getManyAndCount();

      // RESPONSE

      return {
        data,
        pagination: {
          resource: 'subSpace',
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
