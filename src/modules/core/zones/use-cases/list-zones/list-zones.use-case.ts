import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
  ZONE_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Zone } from '../../entities/zone.entity';
import { ListZonesDto } from './list-zones.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListZonesUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listZonesDto: ListZonesDto,
  ): Promise<CommonListResponseDto<Zone>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      includeDeleted,
      fields,
      includeRelations,
      includeNestedChildren,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listZonesDto;

    // REPOSITORY

    const zoneRepository: Repository<Zone> =
      await this.repositoryService.getRepository(Zone);

    // BUILD QUERY

    const queryBuilder = zoneRepository.createQueryBuilder('zone');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('zone.id IN (:...ids)', { ids });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'zone',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: zoneRepository,
      alias: 'zone',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: zoneRepository,
      alias: 'zone',
      relations: includeRelations,
    });

    // NESTED CHILDREN RELATIONS

    if (
      includeNestedChildren &&
      includeRelations?.includes(ZONE_ENTITY_INCLUDE_ENUM.FLOORS)
    ) {
      queryBuilder.leftJoinAndSelect('floors.spaces', 'spaces');
      queryBuilder.leftJoinAndSelect('spaces.subSpaces', 'subSpaces');
      queryBuilder.leftJoinAndSelect('subSpaces.lockSlots', 'lockSlots');
      queryBuilder.leftJoinAndSelect('lockSlots.lock', 'lock');
    }

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: zoneRepository,
      alias: 'zone',
      sort,
      order,
    });

    // PAGINATION

    RepositoryUtils.applyPagination({
      queryBuilder,
      page,
      limit,
    });

    // QUERY EXECUTION

    const [zones, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Zone>({
        queryBuilder,
        logger: this.logger,
      });

    // VALIDATION

    if (ids?.length > 0) {
      const foundIds = zones.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some zones were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // BUILD RESPONSE

    return buildListResponse<Zone>({
      data: zones,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
