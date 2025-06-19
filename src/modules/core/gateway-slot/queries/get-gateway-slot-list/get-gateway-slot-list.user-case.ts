import { Injectable, Scope } from '@nestjs/common';

import { Repository } from 'typeorm';
import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { GetGatewaySlotListDto } from './get-gateway-slot-list.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetGatewaySlotListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getGatewaySlotListDto: GetGatewaySlotListDto): Promise<any> {
    const {
      name,
      page = 1,
      limit = 10,
      include,
      fields,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
    } = getGatewaySlotListDto;

    // REPOSITORY
    const gatewaySlotListRepository: Repository<GatewaySlot> =
      await this.tenantRepositoryService.getRepository(GatewaySlot);
    
    // CREATE THE QUERY BUILDER
    const queryBuilder =
      gatewaySlotListRepository.createQueryBuilder('GatewaySlot');

    if (name) {
      queryBuilder.andWhere('LOWER(GatewaySlot.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }

    // FIELDS
    if (fields?.length > 0) {
      const selectedFields = fields.map(field => `GatewaySlot.${field}`);
      queryBuilder.select(selectedFields);

      if (!selectedFields.includes('GatewaySlot.id')) {
        queryBuilder.addSelect('GatewaySlot.id');
      }

      if (
        !selectedFields.includes(`GatewaySlot.${sort}`) &&
        sort !== COMMON_PAGINATION_SORT_ENUM.ID
      ) {
        queryBuilder.addSelect(`GatewaySlot.${sort}`);
      }
    } else {
      queryBuilder.select('GatewaySlot');
    }

    // Relations
    if (include && include.length > 0) {
      for (const relation of include) {
        queryBuilder.leftJoinAndSelect(`GatewaySlot.${relation}`, relation);
      }
    }

    // Paginación
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      pagination: {
        resource: 'gateway slot',
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }
}
