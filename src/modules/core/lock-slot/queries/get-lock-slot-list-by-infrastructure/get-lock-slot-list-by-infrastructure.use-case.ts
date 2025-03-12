import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { GetLockSlotListByInfrastructureDto } from './get-lock-slot-list-by-infrastructure.dto';
import { LockSlot } from '../../entities/lock-slot.entity';
import { GetSpaceListUseCase } from 'src/modules/core/space/queries/get-space-list/get-space-list.use-case';
import { GetSubSpaceListUseCase } from 'src/modules/core/sub-space/queries/get-sub-space-list/get-sub-space-list.use-case';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotListByInfrastructureUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getSpaceListUseCase: GetSpaceListUseCase,
    private readonly getSubSpaceListUseCase: GetSubSpaceListUseCase,
  ) {}

  async execute(
    getLockSlotListByInfrastructureDto: GetLockSlotListByInfrastructureDto,
  ): Promise<any> {
    try {
      // Extract filters with default values.
      const {
        blockIds = [], // To implement.
        spaceIds = [],
        subSpaceIds = [],
      } = getLockSlotListByInfrastructureDto;

      // Validate that at least one of the arrays has elements.
      if (
        blockIds.length === 0 &&
        spaceIds.length === 0 &&
        subSpaceIds.length === 0
      ) {
        throw new BadRequestException(
          'Missing required fields. Please provide at least one spaceId or subSpaceId.',
        );
      }

      let lockSlotList: LockSlot[] = [];
      let subSpaceIdsListToQuery: number[] = [];

      // Only if spaceIds array is not empty, query spaces.
      if (spaceIds.length > 0) {
        const spaceList = await this.getSpaceListUseCase.execute({
          ids: spaceIds,
        });
        // Extract the IDs of subSpaces related to these spaces.
        subSpaceIdsListToQuery = spaceList.flatMap(space =>
          space.subSpaces.map(subSpace => subSpace.id),
        );
      }

      // Merge provided subSpaceIds with the ones obtained from spaces.
      if (subSpaceIds.length > 0) {
        subSpaceIdsListToQuery = [...subSpaceIdsListToQuery, ...subSpaceIds];
      }

      // Eliminar IDs duplicados utilizando un Set.
      subSpaceIdsListToQuery = [...new Set(subSpaceIdsListToQuery)];

      // If there are subSpace IDs to query.
      if (subSpaceIdsListToQuery.length > 0) {
        // Get subSpaces by the merged IDs.
        const subSpaceList = await this.getSubSpaceListUseCase.execute({
          ids: subSpaceIdsListToQuery,
        });

        // Extract LockSlot IDs from each subSpace.
        let lockSlotIdList: number[] = subSpaceList.flatMap(subSpace =>
          subSpace.lockSlots.map(lockSlot => lockSlot.id),
        );

        // Eliminar IDs duplicados en la lista de LockSlot IDs.
        lockSlotIdList = [...new Set(lockSlotIdList)];

        if (lockSlotIdList.length === 0) {
          throw new NotFoundException(
            'No lock slots found for the given criteria.',
          );
        }

        // Get the LockSlot repository.
        const lockSlotRepository: Repository<LockSlot> =
          await this.tenantRepositoryService.getRepository(LockSlot);

        // Build the query
        const queryBuilder = lockSlotRepository
          .createQueryBuilder('LockSlot')
          .select(['LockSlot.id', 'LockSlot.status', 'LockSlot.name'])
          .where('LockSlot.id IN (:...lockSlotIdList)', { lockSlotIdList })
          .leftJoin('LockSlot.lock', 'lock')
          .addSelect(['lock.id', 'lock.externalId']);

        // Execute the query
        lockSlotList = await queryBuilder.getMany();

        if (!lockSlotList.length) {
          throw new NotFoundException(
            'No lock slots found matching the given criteria.',
          );
        }
      } else {
        // If there are no subSpace IDs to query, return an empty array.
        lockSlotList = [];
      }

      return lockSlotList;
    } catch (error) {
      throw error;
    }
  }
}
