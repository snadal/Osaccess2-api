import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { GetSpaceListDto } from './get-space-list.dto';
import { Space } from '../../entities/space.entity';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetSpaceListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getSpaceListDto: GetSpaceListDto): Promise<any> {
    try {
      // DTO VALIDATION.

      const { ids, types, page = 1, limit = 10 } = getSpaceListDto;

      // REPOSITORY.

      const SpaceListRepository: Repository<Space> =
        await this.tenantRepositoryService.getRepository(Space);

      // QUERY BUILDER.

      const queryBuilder = SpaceListRepository.createQueryBuilder('Space');

      // FILTERS.

      // ID filter.
      if (ids && ids.length > 0) {
        queryBuilder.andWhere('Space.id IN (:...ids)', { ids });
      }

      // Type filter.
      if (types && types.length > 0) {
        queryBuilder.andWhere('Space.type IN (:...types)', { types });
      }

      // OPTIONS. // Need to implement by DTO.

      // Include subSpaces.
      queryBuilder.leftJoinAndSelect('Space.subSpaces', 'subSpaces');

      // QUERY EXECUTION.

      // -- Paginación
      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // QUERY EXECUTION.
      const [data, total] = await queryBuilder.getManyAndCount();

      if (!data.length) {
        throw new NotFoundException(
          `No blocks found matching the given criteria.`,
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
    } catch (error) {
      throw error;
    }
  }
}
