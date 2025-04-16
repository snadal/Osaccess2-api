import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Permission } from '../../entities/permission.entity';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { GetPermissionDto } from './get-permission-list.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetPermissionUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getPermissionDto: GetPermissionDto): Promise<any> {
    try {
      // DTO VALIDATION.

      //console.log('GetPermissionUseCase with getPermissionDto:', getPermissionDto);

      // Descructure DTO fields.
      const {
        id,
        fields,
        include,
        status,
        page = 1,
        limit = 10,
      } = getPermissionDto;

      const repository: Repository<Permission> =
        await this.tenantRepositoryService.getRepository(Permission);

      const queryBuilder = repository.createQueryBuilder('permission');

      // Paginación
      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      const [data, total] = await queryBuilder.getManyAndCount();

      if (!data.length) {
        throw new NotFoundException('No permissions found.');
      }

      return {
        data,
        pagination: {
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
