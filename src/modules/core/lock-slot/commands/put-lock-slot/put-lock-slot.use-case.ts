import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';
import { LockSlot } from '../../entities/lock-slot.entity';
import { GetLockSlotUseCase } from '../../queries/get-lock-slot/get-lock-slot.use-case';
import { PutLockSlotDto } from './put-lock-slot.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class PutLockSlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
  ) {}

  async execute(putLockSlotDto: PutLockSlotDto): Promise<{ data: LockSlot }> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putLockSlotDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id.`,
        );
      }

      // GET EXISTING LOCK-SLOT

      let existingLockSlot: LockSlot;
      try {
        const response = await this.getLockSlotUseCase.execute({ id });
        existingLockSlot = response.data;
      } catch (error) {
        this.logger.warn('PUT /lock-slots', error.message);
        throw new NotFoundException(`Lock slot not found.`);
      }

      // VALIDATE ISACTIVE STATE

      if (updateData.isActive !== undefined) {
        if (updateData.isActive === existingLockSlot.isActive) {
          throw new BadRequestException(
            `Lock slot is already ${updateData.isActive ? 'active' : 'inactive'}.`,
          );
        }
      }

      // NAME CONFLICT VALIDATION

      if (updateData.name && updateData.name !== existingLockSlot.name) {
        try {
          await this.getLockSlotUseCase.execute({ name: updateData.name });
          throw new ConflictException(
            `LockSlot with name ${updateData.name} already exists.`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('PUT /lock-slots', error.message);
            throw new ConflictException(
              `LockSlot with name ${updateData.name} already exists.`,
            );
          }
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(`No data was provided for updating.`);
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

      return { data: updatedLockSlot };
    } catch (error) {
      throw error;
    }
  }
}
