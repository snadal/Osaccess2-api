import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { LockSlot } from '../../entities/lock-slot.entity';
import { GetLockSlotUseCase } from '../../queries/get-lock-slot/get-lock-slot.use-case';
import { PutLockSlotDto } from './put-lock-slot.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable()
export class PutLockSlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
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
        throw new BadRequestException(
          `No identifier was provided. Please provide id ${this.request.requestId}`,
        );
      }

      // GET EXISTING LOCK-SLOT

      let existingLockSlot: LockSlot;
      try {
        existingLockSlot = await this.getLockSlotUseCase.execute({ id });
      } catch (error) {
        this.logger.warn('PUT /lock-slots', error.message);
        throw new NotFoundException(
          `LockSlot with ID ${id} not found. ${this.request.requestId} `,
        );
      }

      // NAME CONFLICT VALIDATION

      if (updateData.name && updateData.name !== existingLockSlot.name) {
        try {
          await this.getLockSlotUseCase.execute({ name: updateData.name });
          throw new ConflictException(
            `LockSlot with name ${updateData.name} already exists. ${this.request.requestId}`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('PUT /lock-slots', error.message);
            throw new ConflictException(
              `LockSlot with name ${updateData.name} already exists. ${this.request.requestId}`,
            );
          }
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(
          `No data was provided for updating. ${this.request.requestId}`,
        );
      }

      // REPOSITORY

      const lockSlotRepository: Repository<LockSlot> =
        await this.repositoryService.getRepository(LockSlot);

      // UPDATE

      const updatedLockSlot = await lockSlotRepository.save({
        ...existingLockSlot,
        ...updateData,
      } as LockSlot);

      // RESPONSE

      return updatedLockSlot;
    } catch (error) {
      throw error;
    }
  }
}
