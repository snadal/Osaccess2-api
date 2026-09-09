import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { PushLockSlotNameToOmnilockUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/push-lock-slot-name-to-omnilock/push-lock-slot-name-to-omnilock.use-case';
import { GetSubSpaceUseCase } from 'src/modules/core/facilities/infrastructure/sub-spaces/use-cases/get-sub-space/get-sub-space.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { GetLockSlotUseCase } from '../get-lock-slot/get-lock-slot.use-case';
import { UpdateLockSlotDto } from './update-lock-slot.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateLockSlotUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly getSubSpaceUseCase: GetSubSpaceUseCase,
    private readonly pushLockSlotNameToOmnilockUseCase: PushLockSlotNameToOmnilockUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateLockSlotDto: UpdateLockSlotDto,
  ): Promise<CommonSingleResponseDto<LockSlot>> {
    // INPUT DESTRUCTURE

    const { id } = updateLockSlotDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING LOCK-SLOT

    let existingLockSlot: LockSlot;
    try {
      const response = await this.getLockSlotUseCase.execute({ id });
      existingLockSlot = response.data;
    } catch (error) {
      this.logger.warn('PUT /lock-slots', error.message);
      throw new NotFoundException(`Lock slot not found.`);
    }

    // NAME CONFLICT VALIDATION - NAME FOR THE SAME SUB-SPACE

    /* if (
      updateLockSlotDto.name &&
      updateLockSlotDto.name !== existingLockSlot.name
    ) {
      try {
        await this.getLockSlotUseCase.execute({ name: updateLockSlotDto.name });
        throw new ConflictException(
          `LockSlot with name ${updateLockSlotDto.name} already exists.`,
        );
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('PUT /lock-slots', error.message);
          throw new ConflictException(
            `LockSlot with name ${updateLockSlotDto.name} already exists.`,
          );
        }
      }
    } */

    // SUB-SPACE VALIDATION
    if (updateLockSlotDto.subSpaceId) {
      try {
        await this.getSubSpaceUseCase.execute({
          id: updateLockSlotDto.subSpaceId,
        });
      } catch (error) {
        this.logger.warn('PUT /lock-slots', error.message);
        throw new BadRequestException(
          `The provided sub-space must exist and be of the correct type.`,
        );
      }
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    const { id: _, subSpaceId, lockId, ...updateData } = updateLockSlotDto;
    if (
      Object.keys(updateData).length === 0 &&
      subSpaceId === undefined &&
      lockId === undefined
    ) {
      return {
        data: existingLockSlot,
      };
    }

    // REPOSITORY

    const lockSlotRepository: Repository<LockSlot> =
      await this.repositoryService.getRepository(LockSlot);

    // UPDATE SIMPLE FIELDS
    if (Object.keys(updateData).length > 0) {
      await RepositoryUtils.update({
        repository: lockSlotRepository,
        criteria: id,
        partialEntity: updateData,
        operation: 'updating',
        logger: this.logger,
      });
    }

    // UPDATE SUB-SPACE RELATION
    if (subSpaceId !== undefined) {
      if (subSpaceId === null) {
        await lockSlotRepository
          .createQueryBuilder()
          .relation(LockSlot, 'subSpace')
          .of(id)
          .set(null);
      } else {
        await lockSlotRepository
          .createQueryBuilder()
          .relation(LockSlot, 'subSpace')
          .of(id)
          .set(subSpaceId);
      }
    }

    // UPDATE LOCK RELATION (lockId is RelationId — must use relation API, not column update)
    if (lockId !== undefined) {
      await lockSlotRepository
        .createQueryBuilder()
        .relation(LockSlot, 'lock')
        .of(id)
        .set(lockId ?? null);
    }

    // PUSH LOCK-SLOT NAME TO OMNILOCK WHEN NAME CHANGES

    const lockSlotNameChanged =
      updateLockSlotDto.name !== undefined &&
      updateLockSlotDto.name !== existingLockSlot.name;

    if (lockSlotNameChanged) {
      await this.pushOmnilockLockNameIfNeeded(id);
    }

    // GET UPDATED LOCK SLOT
    const updatedLockSlotResponse = await this.getLockSlotUseCase.execute({
      id,
    });
    const updated = updatedLockSlotResponse.data;

    // RESPONSE

    return {
      data: updated,
    };
  }

  private async pushOmnilockLockNameIfNeeded(
    lockSlotId: number,
  ): Promise<void> {
    try {
      await this.pushLockSlotNameToOmnilockUseCase.execute({ id: lockSlotId });
    } catch (error) {
      this.logger.warn(
        'PUT /lock-slots',
        `Failed to push lock name to Omnilock for lock slot ${lockSlotId}: ${error.message}`,
      );
    }
  }
}
