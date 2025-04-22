import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Permission } from '../../entities/permission.entity';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { GetPermissionListDto } from './get-permission-list.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetPermissionListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getPermissionListDto: GetPermissionListDto): Promise<any> {
    try {
      // DTO VALIDATION.

      //console.log('GetPermissionUseCase with getPermissionDto:', getPermissionDto);

      // Descructure DTO fields.
      const {
        ids,
        fields,
        include,
        page = 1,
        limit = 10,
      } = getPermissionListDto;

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
          resource: 'permission',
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
