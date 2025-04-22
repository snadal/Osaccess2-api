import { Injectable, Scope } from '@nestjs/common';
import { GetGatewayListDto } from './get-gateway-list.dto';

import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Repository } from 'typeorm';
import { Gateway } from '../../entities/gateway.entity';

@Injectable({ scope: Scope.REQUEST })
export class GetGatewayListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getGatewayListDto: GetGatewayListDto): Promise<any> {
    try {
      const { name, page = 1, limit = 10 } = getGatewayListDto;

      // REPOSITORY
      const gatewayListRepository: Repository<Gateway> =
        await this.tenantRepositoryService.getRepository(Gateway);

      // QUERY BUILDER
      const queryBuilder = gatewayListRepository.createQueryBuilder('gateway');

      // Build the query using TypeORM query builder.
      // this.gatewayListRepository.createQueryBuilder('gateway');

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
          resource: 'gateway',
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
