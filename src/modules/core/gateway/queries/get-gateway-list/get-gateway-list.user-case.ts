import { Injectable, Scope } from '@nestjs/common';
import { GetGatewayListDto } from './get-gateway-list.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Repository } from 'typeorm';
import { Gateway } from '../../entities/gateway.entity';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetGatewayListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getGatewayListDto: GetGatewayListDto): Promise<any> {
    try {
      const { 
        name, 
        page = 1, 
        limit = 10, 
        include, 
        fields,
        sort = COMMON_PAGINATION_SORT_ENUM.ID 
      } = getGatewayListDto;

      // REPOSITORY
      const gatewayListRepository: Repository<Gateway> =
        await this.tenantRepositoryService.getRepository(Gateway);

      // QUERY BUILDER
      const queryBuilder = gatewayListRepository.createQueryBuilder('Gateway');

      if (name) {
        queryBuilder.andWhere('LOWER(Gateway.name) LIKE LOWER(:name)', {
          name: `%${name}%`,
        });
      }

      // FIELDS
      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Gateway.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Gateway.id')) {
          queryBuilder.addSelect('Gateway.id');
        }

        if (
          !selectedFields.includes(`Gateway.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`Gateway.${sort}`);
        }
      } else {
        queryBuilder.select('Gateway');
      }

      // Relations
      if (include && include.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Gateway.${relation}`, relation);
        }
      }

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
