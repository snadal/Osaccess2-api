import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { GetLockListDto } from './get-lock-list.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Lock } from '../../../entities/lock.entity';

@Injectable({ scope: Scope.REQUEST })
export class GetLockListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getLockListDto: GetLockListDto): Promise<any> {
    const {
      type,
      alias,
      status,
      fields,
      include,
      page = 1,
      limit = 10,
    } = getLockListDto;

    const lockRepository: Repository<Lock> =
      await this.tenantRepositoryService.getRepository(Lock);

    const queryBuilder = lockRepository.createQueryBuilder('lock');

    // -- Filtros
    if (type) {
      queryBuilder.andWhere('lock.type = :type', { type });
    }

    if (alias) {
      queryBuilder.andWhere('lock.alias = :alias', { alias });
    }

    if (status?.length) {
      queryBuilder.andWhere('lock.status IN (:...statuses)', {
        statuses: status.split(','),
      });
    } else {
      queryBuilder.andWhere('lock.status = :status', { status: 'active' });
    }

    // -- Campos seleccionados
    if (fields?.length) {
      const selectedFields = fields.map(field => `lock.${field}`);
      queryBuilder.select(selectedFields);
      if (!selectedFields.includes('lock.id'))
        queryBuilder.addSelect('lock.id');
    }

    // -- Relaciones dinámicas
    const validRelations = ['lockSlot'];
    if (include?.length) {
      include.forEach(relation => {
        if (validRelations.includes(relation)) {
          queryBuilder.leftJoinAndSelect(`lock.${relation}`, relation);
        }
      });
    }

    // -- Paginación
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    if (!data.length) {
      throw new NotFoundException(`No locks found with the given filters.`);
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
  }
}
