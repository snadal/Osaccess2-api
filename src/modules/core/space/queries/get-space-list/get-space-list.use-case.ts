import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { GetSpaceListDto } from './get-space-list.dto';
import { Space } from '../../entities/space.entity';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetSpaceListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getSpaceListDto: GetSpaceListDto): Promise<Space[]> {
    try {
      // DTO VALIDATION.

      const { ids, types } = getSpaceListDto;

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

      const spaceLists = await queryBuilder.getMany();

      // RESPONSE.

      if (!spaceLists.length) {
        throw new NotFoundException(
          `No blocks found matching the given criteria.`,
        );
      }

      // Return.
      return spaceLists;
    } catch (error) {
      throw error;
    }
  }
}
