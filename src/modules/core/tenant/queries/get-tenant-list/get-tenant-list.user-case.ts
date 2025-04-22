import { Injectable, NotFoundException } from '@nestjs/common';
import { Tenant } from '../../entities/tenant.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetTenantListDto } from './get-tenant.list.dto';

// -- lino
@Injectable()
export class GetTenantListUserCase {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
  ) {}

  async execute(getTenantDto: GetTenantListDto): Promise<any> {
    try {
      // Desestructurar
      const { avoidNull, page = 1, limit = 1, include, } = getTenantDto;

      const queryBuilder = this.tenantRepository.createQueryBuilder('tenant');

      
      // -- Relaciones // se puede extender despues
      if (include && include.length > 0) {
        const includeRelationes = include.split(',');
      }

      // -- Paginacion  // skip = siguiente
      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // --  Ejecutar consulta
      const [tenants, total] = await queryBuilder.getManyAndCount();

      if (!tenants || tenants.length === 0) {
        throw new NotFoundException('Tenants No Encontrado');
      }

      // -- Elimiar caampos nulos si se solicita
      if (avoidNull) {
        tenants.forEach(tenant => {
          Object.keys(tenant).forEach(key => {
            if (tenant[key] == null) {
              delete tenant[key];
            }
          });
        });
      }
      // -- Retornar datos + Paginacion
      return {
        Data: tenants,
        Pagination: {
          resource: 'Tenant',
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
