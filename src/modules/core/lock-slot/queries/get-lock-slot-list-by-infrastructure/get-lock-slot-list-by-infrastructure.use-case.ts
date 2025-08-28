import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { GetLockSlotListByInfrastructureDto } from './get-lock-slot-list-by-infrastructure.dto';
import { LockSlot } from '../../entities/lock-slot.entity';
import { GetSpaceListUseCase } from 'src/modules/core/space/queries/get-space-list/get-space-list.use-case';
import { GetSubSpaceListUseCase } from 'src/modules/core/sub-space/queries/get-sub-space-list/get-sub-space-list.use-case';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { SPACE_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { SUB_SPACE_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotListByInfrastructureUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getSpaceListUseCase: GetSpaceListUseCase,
    private readonly getSubSpaceListUseCase: GetSubSpaceListUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(
    getLockSlotListByInfrastructureDto: GetLockSlotListByInfrastructureDto,
  ): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        zoneIds = [],
        floorIds = [],
        spaceIds = [],
        subSpaceIds = [],
      } = getLockSlotListByInfrastructureDto;

      // INPUT VALIDATION

      if (
        zoneIds.length === 0 &&
        floorIds.length === 0 &&
        spaceIds.length === 0 &&
        subSpaceIds.length === 0
      ) {
        throw new BadRequestException(
          `Missing required fields. Please provide at least one spaceId or subSpaceId. ${this.request.requestId}`,
        );
      }

      // GET SUBSPACE IDs FROM SPACES IF PROVIDED

      let subSpaceIdsListToQuery: number[] = [];

      if (spaceIds?.length > 0) {
        const spaceList = await this.getSpaceListUseCase.execute({
          ids: spaceIds,
          include: [SPACE_ENTITY_INCLUDE_ENUM.SUB_SPACES],
        });

        subSpaceIdsListToQuery = spaceList.data.flatMap(
          space => space?.subSpaces?.map(subSpace => subSpace.id) || [],
        );
      }

      // MERGE WITH PROVIDED SUBSPACE IDS

      if (subSpaceIds?.length > 0) {
        subSpaceIdsListToQuery = [...subSpaceIdsListToQuery, ...subSpaceIds];
      }

      // REMOVE DUPLICATES

      subSpaceIdsListToQuery = [...new Set(subSpaceIdsListToQuery)];

      if (subSpaceIdsListToQuery.length === 0) {
        return [];
      }

      // GET SUBSPACES WITH THEIR LOCKSLOTS

      const subSpaceList = await this.getSubSpaceListUseCase.execute({
        ids: subSpaceIdsListToQuery,
        include: [SUB_SPACE_ENTITY_INCLUDE_ENUM.LOCK_SLOTS],
      });

      // EXTRACT UNIQUE LOCKSLOT IDs

      const lockSlotIdList = [
        ...new Set(
          subSpaceList.data.flatMap(
            subSpace => subSpace.lockSlots?.map(lockSlot => lockSlot.id) || [],
          ),
        ),
      ];

      if (lockSlotIdList.length === 0) {
        throw new NotFoundException(
          `No lock slots found for the given criteria. ${this.request.requestId}`,
        );
      }

      // GET LOCKSLOTS WITH THEIR LOCKS

      const lockSlotRepository: Repository<LockSlot> =
        await this.repositoryService.getRepository(LockSlot);

      const lockSlotList = await lockSlotRepository
        .createQueryBuilder('LockSlot')
        .select(['LockSlot.id', 'LockSlot.name'])
        .where('LockSlot.id IN (:...lockSlotIdList)', { lockSlotIdList })
        .leftJoinAndSelect('LockSlot.lock', 'lock')
        .getMany();

      if (!lockSlotList.length) {
        throw new NotFoundException(
          `No lock slots found matching the given criteria.`,
        );
      }

      return lockSlotList;

      // TRANSFORM RESPONSE

      /* return lockSlotList.map(lockSlot => ({
        id: lockSlot.id,
        name: lockSlot.name,
        lock: lockSlot.lock
          ? {
              id: lockSlot.lock.id,
              externalId: lockSlot.lock.externalId,
            }
          : undefined,
      })); */
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      this.logger.error(
        'Error getting lock slots by infrastructure',
        'GetLockSlotListByInfrastructureUseCase',
        error,
      );
      throw error;
    }
  }
}
