import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { LockSlot } from '../../entities/lock-slot.entity';
import { GetLockSlotUseCase } from '../../queries/get-lock-slot/get-lock-slot.use-case';
import { PutLockSlotDto } from './put-lock-slot.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PutLockSlotUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putLockSlotDto: PutLockSlotDto): Promise<LockSlot> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putLockSlotDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Missing required ID field');
      }

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException('No data provided for update');
      }

      // GET EXISTING LOCK-SLOT

      let existingLockSlot: LockSlot = null;

      try {
        existingLockSlot = await this.getLockSlotUseCase.execute({ id });
      } catch (error) {
        if (error instanceof NotFoundException) {
          this.logger.warn('PUT /lock-slots', `LockSlot with ID ${id} not found`);
          throw new UnprocessableEntityException(
            `LockSlot with ID ${id} not found.`,
          );
        }
        throw error;
      }

      if (!existingLockSlot) {
        throw new UnprocessableEntityException(
          'The provided lock-slot must exist and be of the correct type.',
        );
      }

      // CONFLICT VALIDATION

      if (updateData.name && updateData.name !== existingLockSlot.name) {
        try {
          await this.getLockSlotUseCase.execute({ name: updateData.name });
          throw new ConflictException(
            `LockSlot with name ${updateData.name} already exists.`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('PUT /lock-slots', error.message);
            throw new UnprocessableEntityException(
              `LockSlot with name ${updateData.name} already exists.`,
            );
          }
        }
      }

      // REPOSITORY

      const lockSlotRepository: Repository<LockSlot> =
        await this.repositoryService.getRepository(LockSlot);

      // UPDATE MODEL

      const updatedLockSlotModel = {
        ...existingLockSlot,
        ...updateData,
      };

      // SAVE MODEL TO DATABASE

      const savedLockSlot = await lockSlotRepository.save(updatedLockSlotModel as LockSlot);

      // RESPONSE

      return savedLockSlot;
    } catch (error) {
      throw error;
    }
  }
}
