import { Injectable, Scope } from '@nestjs/common';

import { Repository } from 'typeorm';
import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { GetGatewaySlotListDto } from './get-gateway-slot-list.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetGatewaySlotListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getGatewaySlotListDto: GetGatewaySlotListDto): Promise<any> {
    const {
      name,
      gatewayId,
      page = 1,
      limit = 10,
      include,
    } = getGatewaySlotListDto;

    // REPOSITORY
    const gatewaySlotListRepository: Repository<GatewaySlot> =
      await this.tenantRepositoryService.getRepository(GatewaySlot);
    // CREAT EL QUERY BUILDER
    const queryBuilder =
      gatewaySlotListRepository.createQueryBuilder('GatewaySlot');

    if (name) {
      queryBuilder.andWhere('LOWER(GatewaySlot.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }

    if (gatewayId) {
      queryBuilder.andWhere('GatewaySlot.gatewayId = :gatewayId', {
        gatewayId,
      });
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
