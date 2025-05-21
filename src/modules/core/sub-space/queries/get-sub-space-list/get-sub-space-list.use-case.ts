import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { GetSubSpaceListDto } from './get-sub-space-list.dto';
import { SubSpace } from '../../entities/sub-space.entity';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetSubSpaceListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getSubSpaceListDto: GetSubSpaceListDto): Promise<any> {
    try {
      // DTO VALIDATION.

      const { ids, spaceIds, types, page = 1, limit = 10 } = getSubSpaceListDto;

      // REPOSITORY.

      const SubSpaceListRepository: Repository<SubSpace> =
        await this.tenantRepositoryService.getRepository(SubSpace);

      // QUERY BUILDER.

      const queryBuilder =
        SubSpaceListRepository.createQueryBuilder('SubSpace');

      // FILTERS.

      // ID filter.
      if (ids && ids.length > 0) {
        queryBuilder.andWhere('SubSpace.id IN (:...ids)', { ids });
      }

      if (spaceIds && spaceIds.length > 0) {
        queryBuilder.andWhere('SubSpace.spaceId IN (:...spaceIds)', {
          spaceIds,
        });
      }

      // Type filter.
      if (types && types.length > 0) {
        queryBuilder.andWhere('SubSpace.type IN (:...types)', { types });
      }

      // OPTIONS. // Need to implement by DTO.

      // Include lockSlots. // -- Relaciones
      queryBuilder.leftJoinAndSelect('SubSpace.lockSlots', 'lockSlots');

      // -- Paginación
      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      const [data, total] = await queryBuilder.getManyAndCount();

      if (!data.length) {
        throw new NotFoundException(
          `No blocks found matching the given criteria.`,
        );
      }

      return {
        data,
        pagination: {
          resource: 'sub-space',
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
