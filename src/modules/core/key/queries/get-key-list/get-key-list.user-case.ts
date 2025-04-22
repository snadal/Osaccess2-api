import { Injectable, NotFoundException, Scope } from '@nestjs/common';

import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Repository } from 'typeorm';
import { Key } from '../../entities/key.entity';
import { GetKeyListDto } from './get-key-list.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetKeyListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getKeyListDto: GetKeyListDto): Promise<any> {
    const { page = 1, limit = 10 } = getKeyListDto;

    const keyRepository: Repository<Key> =
      await this.tenantRepositoryService.getRepository(Key);

    const queryBuilder = keyRepository.createQueryBuilder('key');



    // Paginación
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    if (!data.length) {
      throw new NotFoundException(`No keys found with the provided filters.`);
    }

    return {
      data,
      pagination: {
        resource: 'key',
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }
}
