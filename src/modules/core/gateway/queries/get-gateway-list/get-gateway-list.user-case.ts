import { Injectable, Scope } from '@nestjs/common';

import { Gateway } from '../../entities/gateway.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { GetGatewayListDto } from './get-gateway.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetGatewayListUseCase {
  constructor(
    @InjectRepository(Gateway)
    private readonly gatewayRepository: Repository<Gateway>,
  ) {}

  async execute(getGatewayListDto: GetGatewayListDto): Promise<any> {
    const { status, name, page = 1, limit = 10 } = getGatewayListDto;

    const queryBuilder = this.gatewayRepository.createQueryBuilder('gateway');

    if (status) {
      queryBuilder.andWhere('gateway.status = :status', { status });
    }

    if (name) {
      queryBuilder.andWhere('LOWER(gateway.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }

    // Relaciones (opcional: slots)
    queryBuilder.leftJoinAndSelect('gateway.gatewaySlots', 'gatewaySlots');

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
