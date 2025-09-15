import {
  Injectable,
  ConflictException,
  Scope,
  NotFoundException,
  UnprocessableEntityException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { PostLockSlotDto } from './post-lock-slot.dto';
import { LockSlot } from '../../entities/lock-slot.entity';
import { GetLockSlotUseCase } from '../../queries/get-lock-slot/get-lock-slot.use-case';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { GetSubSpaceUseCase } from 'src/modules/core/sub-space/queries/get-sub-space/get-sub-space.use-case';
import { SUB_SPACE_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class PostLockSlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly getSubSpaceUseCase: GetSubSpaceUseCase,
  ) {}

  async execute(postLockSlotDto: PostLockSlotDto): Promise<{ data: LockSlot }> {
    try {
      // INPUT DESTRUCTURE

      const { subSpaceId, name } = postLockSlotDto;

      // INPUT VALIDATION

      if (!subSpaceId) {
        throw new NotFoundException(
          `Missing required fields. Please provide subSpaceId.`,
        );
      }

      // CONFLICT VALIDATION

      if (name) {
        try {
          await this.getLockSlotUseCase.execute({ name });
          throw new ConflictException(
            `LockSlot with name ${name} already exists. `,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('POST /lock-slots', error.message);
            throw new UnprocessableEntityException(
              `LockSlot with name ${name} already exists. `,
            );
          }
        }
      }

      // RELATIONS VALIDATION

      let subSpace: SubSpace = null;

      try {
        const response = await this.getSubSpaceUseCase.execute({
          id: subSpaceId,
          include: [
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
          `The SubSpace provided is not valid. `,
        );
      }

      // NAMING

      if (!name) {
        let lockSlotIncrement = 1;

        if (subSpace.lockSlots && subSpace.lockSlots.length > 0) {
          lockSlotIncrement = subSpace.lockSlots.length + 1;
        }
        postLockSlotDto.name = `Entrance ${lockSlotIncrement}`;
      }

      // REPOSITORY

      const lockSlotRepository: Repository<LockSlot> =
        await this.repositoryService.getRepository(LockSlot);

      // CREATE MODEL

      const createdLockSlotModel = lockSlotRepository.create(postLockSlotDto);

      createdLockSlotModel.subSpace = subSpace;

      // SAVE MODEL TO DATABASE

      const savedLockSlot = await lockSlotRepository.save(createdLockSlotModel);

      // RESPONSE

      return { data: savedLockSlot };
    } catch (error) {
      throw error;
    }
  }
}
