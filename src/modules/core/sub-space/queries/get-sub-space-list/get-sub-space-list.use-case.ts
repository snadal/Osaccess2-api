import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { GetSubSpaceListDto } from './get-sub-space-list.dto';
import { SubSpace } from '../../entities/sub-space.entity';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetSubSpaceListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getSubSpaceListDto: GetSubSpaceListDto): Promise<SubSpace[]> {
    try {
      // DTO VALIDATION.

      const { ids, types } = getSubSpaceListDto;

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

      // Type filter.
      if (types && types.length > 0) {
        queryBuilder.andWhere('SubSpace.type IN (:...types)', { types });
      }

      // OPTIONS. // Need to implement by DTO.

      // Include lockSlots.
      queryBuilder.leftJoinAndSelect('SubSpace.lockSlots', 'lockSlots');

      // QUERY EXECUTION.

      const subSpaceLists = await queryBuilder.getMany();

      // RESPONSE.

      if (!subSpaceLists.length) {
        throw new NotFoundException(
          `No blocks found matching the given criteria.`,
        );
      }

      // Return.
      return subSpaceLists;
    } catch (error) {
      throw error;
    }
  }
}
