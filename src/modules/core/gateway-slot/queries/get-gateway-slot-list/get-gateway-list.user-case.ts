import { Injectable, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { GetGatewaySlotListDto } from './get-gateway.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetGatewaySlotListUseCase {
  constructor(
    @InjectRepository(GatewaySlot)
    private readonly gatewaySlotRepository: Repository<GatewaySlot>,
  ) {}

  async execute(getGatewaySlotListDto: GetGatewaySlotListDto): Promise<any> {
    const { status, name, gatewayId, page = 1, limit = 10 } = getGatewaySlotListDto;

    const queryBuilder = this.gatewaySlotRepository.createQueryBuilder('gateway_slot');

    if (status) {
      queryBuilder.andWhere('gateway_slot.status = :status', { status });
    }

    if (name) {
      queryBuilder.andWhere('LOWER(gateway_slot.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }

    if (gatewayId) {
      queryBuilder.andWhere('gateway_slot.gatewayId = :gatewayId', { gatewayId });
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
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }
}
