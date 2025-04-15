import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { GetLockSlotListDto } from './get-lock-slot-list.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Repository } from 'typeorm';
import { LockSlot } from '../../entities/lock-slot.entity';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getLockSlotListDto: GetLockSlotListDto): Promise<any> {
    const {
      lockId,
      subSpaceId,
      status,
      name,
      page = 1,
      limit = 10,
    } = getLockSlotListDto;

    const repository: Repository<LockSlot> =
      await this.tenantRepositoryService.getRepository(LockSlot);

    const queryBuilder = repository.createQueryBuilder('lockSlot');

    // Filtros
    if (status) {
      queryBuilder.andWhere('lockSlot.status = :status', { status });
    }

    if (name) {
      queryBuilder.andWhere('LOWER(lockSlot.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }

    if (lockId) {
      queryBuilder.andWhere('lockSlot.lockId = :lockId', { lockId });
    }

    if (subSpaceId) {
      queryBuilder.andWhere('lockSlot.subSpaceId = :subSpaceId', {
        subSpaceId,
      });
    }

    // Relaciones
    queryBuilder
      .leftJoinAndSelect('lockSlot.lock', 'lock')
      .leftJoinAndSelect('lockSlot.subSpace', 'subSpace');

    // Paginación
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    if (!data.length) {
      throw new NotFoundException(
        `No lock slots found with the provided filters.`,
      );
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
