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
    const { name, gatewayId, page = 1, limit = 10 } = getGatewaySlotListDto;

    // REPOSITORY
    const gatewaySlotListRepository: Repository<GatewaySlot> =
      await this.tenantRepositoryService.getRepository(GatewaySlot);
    // CREAT EL QUERY BUILDER
    const queryBuilder =
      gatewaySlotListRepository.createQueryBuilder('gateway_slot');

    if (name) {
      queryBuilder.andWhere('LOWER(gateway_slot.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }

    if (gatewayId) {
      queryBuilder.andWhere('gateway_slot.gatewayId = :gatewayId', {
        gatewayId,
      });
    }

    // Join con gateway si quieres obtener datos del padre
    queryBuilder.leftJoinAndSelect('gateway_slot.gateway', 'gateway');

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
