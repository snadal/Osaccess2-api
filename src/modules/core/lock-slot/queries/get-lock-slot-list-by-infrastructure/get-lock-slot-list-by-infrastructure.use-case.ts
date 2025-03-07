import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { GetLockSlotListByInfrastructureDto } from './get-lock-slot-list-by-infrastructure.dto';
import { LockSlot } from '../../entities/lock-slot.entity';
import { GetSpaceListUseCase } from 'src/modules/core/space/queries/get-space-list/get-space-list.use-case';
import { GetSubSpaceListUseCase } from 'src/modules/core/sub-space/queries/get-sub-space-list/get-sub-space-list.use-case';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';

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
      // Extract filters
      const { blockIds, spaceIds, subSpaceIds } =
        getLockSlotListByInfrastructureDto;

      // Get Spaces by spaceIdsListToQuery
      const spaceList = await this.getSpaceListUseCase.execute({
        ids: spaceIds,
      });

      // Collect all sub-space IDs related to the spaces
      const spaceSubSpaceIdListToQuery: number[] = spaceList.flatMap(space =>
        space.subSpaces.map(subSpace => subSpace.id),
      );

      // Merge subSpaceIds with the collected sub-space IDs
      const subSpaceIdsListToQuery = [
        ...subSpaceIds,
        ...spaceSubSpaceIdListToQuery,
      ];

      // Get SubSpaces by subSpaceIdsListToQuery
      const subSpaceList = await this.getSubSpaceListUseCase.execute({
        ids: subSpaceIdsListToQuery,
      });

      // Collect LockSlot IDs from SubSpaces
      const lockSlotIdList: number[] = subSpaceList.flatMap(subSpace =>
        subSpace.lockSlots.map(lockSlot => lockSlot.id),
      );

      if (lockSlotIdList.length === 0) {
        throw new NotFoundException(
          `No lock slots found for the given criteria.`,
        );
      }

      // Get Repository
      const lockSlotRepository: Repository<LockSlot> =
        await this.tenantRepositoryService.getRepository(LockSlot);

      // Query Builder
      const queryBuilder = lockSlotRepository
        .createQueryBuilder('LockSlot')
        .select(['LockSlot.id', 'LockSlot.status', 'LockSlot.name']) // Step 1: Select required fields
        .where('LockSlot.id IN (:...lockSlotIdList)', { lockSlotIdList }) // Step 2: Apply filtering
        .leftJoin('LockSlot.lock', 'lock') // Step 3: Join Lock
        .addSelect(['lock.id', 'lock.externalId']); // Select only id an externalId from lock relation

      // Execute Query
      const lockSlotList = await queryBuilder.getMany();

      if (!lockSlotList.length) {
        throw new NotFoundException(
          `No lock slots found matching the given criteria.`,
        );
      }

      return lockSlotList;
    } catch (error) {
      throw error;
    }
  }
}
