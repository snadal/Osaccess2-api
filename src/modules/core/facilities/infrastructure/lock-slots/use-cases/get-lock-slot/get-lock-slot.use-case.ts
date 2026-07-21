import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { ReconcileLockSlotLockRelationUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/reconcile-lock-slot-lock-relation/reconcile-lock-slot-lock-relation.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { GetLockSlotDto } from './get-lock-slot.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly reconcileLockSlotLockRelationUseCase: ReconcileLockSlotLockRelationUseCase,
  ) {}

  async execute(
    getLockSlotDto: GetLockSlotDto,
  ): Promise<CommonSingleResponseDto<LockSlot>> {
    // INPUT DESTRUCTURING

    const {
      id,
      name,
      includeDeleted,
      fields,
      includeRelations,
      includeNestedParents,
    } = getLockSlotDto;

    // INPUT VALIDATION

    // At least one of id or name must be provided
    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY

    const lockSlotRepository: Repository<LockSlot> =
      await this.repositoryService.getRepository(LockSlot);

    // BUILD QUERY

    const queryBuilder = lockSlotRepository.createQueryBuilder('lockSlot');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('lockSlot.id = :id', { id });
    } else if (name) {
      queryBuilder.where('lockSlot.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'lockSlot',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: lockSlotRepository,
      alias: 'lockSlot',
      fields,
    });

    // INCLUDE RELATIONS

    const includesLockRelation = includeRelations?.includes(
      LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK,
    );
    const deferredRelations = (includeRelations ?? []).filter(
      relation => relation !== LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK,
    );

    RepositoryUtils.ensureDeferredRelationJoinColumns({
      queryBuilder,
      repository: lockSlotRepository,
      alias: 'lockSlot',
      relations: deferredRelations,
      fields,
    });

    if (includesLockRelation) {
      queryBuilder.leftJoinAndSelect('lockSlot.lock', 'lock');
    }

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: lockSlotRepository,
      alias: 'lockSlot',
      relations: deferredRelations,
    });

    // INCLUDE NESTED PARENTS

    if (includeNestedParents) {
      queryBuilder.leftJoinAndSelect('lockSlot.subSpace', 'subSpace');
      queryBuilder.leftJoinAndSelect('subSpace.space', 'space');
      queryBuilder.leftJoinAndSelect('space.floor', 'floor');
      queryBuilder.leftJoinAndSelect('floor.building', 'building');
    }

    // QUERY EXECUTION

    const lockSlot = await RepositoryUtils.getEntityByQueryBuilder<LockSlot>({
      queryBuilder,
      logger: this.logger,
    });

    if (!lockSlot) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `LockSlot with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // CLEAR STALE LOCK RELATION (soft-deleted / missing / no externalId)

    await this.reconcileLockSlotLockRelationUseCase.execute({
      lockSlots: [lockSlot],
    });

    // RESPONSE

    return { data: lockSlot };
  }
}
