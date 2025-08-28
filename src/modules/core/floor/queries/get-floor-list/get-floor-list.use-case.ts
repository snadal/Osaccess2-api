import { Injectable, Scope, NotFoundException, Inject } from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { GetFloorListDto } from './get-floor-list.dto';
import { Floor } from '../../entities/floor.entity';
import { Repository } from 'typeorm';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class GetFloorListUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(getFloorListDto: GetFloorListDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE
      const {
        ids,
        name,
        fields,
        include,
        isActive,
        limit = 10,
        page = 1,
        sort = COMMON_PAGINATION_SORT_ENUM.ID,
      } = getFloorListDto;

      // REPOSITORY
      const floorListRepository: Repository<Floor> =
        await this.repositoryService.getRepository(Floor);

      // QUERY BUILDER
      const queryBuilder = floorListRepository.createQueryBuilder('Floor');

      // FILTERS
      if (ids?.length > 0) {
        queryBuilder.andWhere('Floor.id IN (:...ids)', { ids });
      }

      if (name) {
        queryBuilder.andWhere('LOWER(Floor.name) LIKE LOWER(:name)', {
          name: `%${name}%`,
        });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Floor.isActive = :isActive', { isActive });
      }

      // FIELDS
      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Floor.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Floor.id')) {
          queryBuilder.addSelect('Floor.id');
        }

        if (
          !selectedFields.includes(`Floor.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`Floor.${sort}`);
        }
      } else {
        queryBuilder.select('Floor');
      }

      // RELATIONS
      if (include && include.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Floor.${relation}`, relation);
        }
      }

      // SORTING
      queryBuilder.orderBy(`Floor.${sort}`, 'ASC');

      // PAGINATION
      let skip = 0;
      let take: number;

      const noPagination = limit === 0 || limit === 1;
      const hasIds = Array.isArray(ids) && ids.length > 0;

      if (hasIds || noPagination) {
        // NO Pagination
        take = hasIds ? ids.length : limit;
      } else {
        // YES Pagination
        skip = (page - 1) * limit;
        take = limit;
      }

      queryBuilder.skip(skip).take(take);

      // EXECUTION
      const [data, total] = await queryBuilder.getManyAndCount();

      // OUTPUT VALIDATION
      if (ids?.length > 0) {
        const foundIds = data.map(item => item.id);
        const missingIds = ids.filter(id => !foundIds.includes(id));

        if (missingIds.length > 0) {
          throw new NotFoundException(
            `Some floors were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested. ${this.request.requestId}`,
          );
        }
      }

      // RESPONSE
      return {
        data,
        pagination: {
          resource: 'Floor',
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
