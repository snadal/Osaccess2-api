import {
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { SUB_SPACE_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { SubSpace } from 'src/modules/core/sub-spaces/entities/sub-space.entity';
import { GetSubSpaceUseCase } from 'src/modules/core/sub-spaces/use-cases/get-sub-space/get-sub-space.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { GetLockSlotUseCase } from '../get-lock-slot/get-lock-slot.use-case';
import { CreateLockSlotDto } from './create-lock-slot.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateLockSlotUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly getSubSpaceUseCase: GetSubSpaceUseCase,
  ) {}

  async execute(
    createLockSlotDto: CreateLockSlotDto,
  ): Promise<CommonSingleResponseDto<LockSlot>> {
    // INPUT DESTRUCTURING

    const { subSpaceId, name, ...rest } = createLockSlotDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      subSpaceId,
    });

    // REPOSITORY

    const lockSlotRepository: Repository<LockSlot> =
      await this.repositoryService.getRepository(LockSlot);

    // CONFLICT VALIDATION - NAME FOR THE SAME SUB-SPACE

    /* if (name) {
      try {
        await this.getLockSlotUseCase.execute({ name });
        throw new ConflictException(
          `LockSlot with name ${name} already exists.`,
        );
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('POST /lock-slots', error.message);
          throw new UnprocessableEntityException(
            `LockSlot with name ${name} already exists.`,
          );
        }
      }
    } */

    // RELATIONS VALIDATION

    let subSpace: SubSpace = null;

    try {
      const response = await this.getSubSpaceUseCase.execute({
        id: subSpaceId,
        includeRelations: [
          SUB_SPACE_ENTITY_INCLUDE_ENUM.SPACE,
          SUB_SPACE_ENTITY_INCLUDE_ENUM.LOCK_SLOTS,
        ],
      });
      subSpace = response.data;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new NotFoundException(
          `SubSpace with id ${subSpaceId} not found.`,
        );
      }
      this.logger.warn('POST /lock-slots', error.message);
    }
    if (!subSpace) {
      throw new UnprocessableEntityException(
        `The SubSpace provided is not valid.`,
      );
    }

    // MAX LOCK SLOTS VALIDATION (10 MAXIMUM ACTIVE LOCK SLOTS PER SUB-SPACE)
    const lockSlots = subSpace.lockSlots ?? [];
    if (lockSlots.length >= 10) {
      throw new ConflictException(
        'Maximum number of lock slots per sub-space (10) reached.',
      );
    }

    // NAMING

    let finalName = name;
    if (!finalName) {
      let lockSlotIncrement = 1;
      if (lockSlots.length > 0) {
        lockSlotIncrement = lockSlots.length + 1;
      }
      finalName = `Entrance ${lockSlotIncrement}`;
    }

    // CREATE MODEL

    const createdLockSlotModel = lockSlotRepository.create({
      name: finalName,
      subSpace,
      ...rest,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedLockSlot = await RepositoryUtils.save({
      repository: lockSlotRepository,
      entity: createdLockSlotModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedLockSlot };
  }
}
