import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';
import { Key } from '../../entities/key.entity';
import { GetKeyUseCase } from '../../queries/get-key/get-key.use-case';
import { PutKeyDto } from './put-key.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Method } from '../../../method/entities/method.entity';
import { LockSlot } from '../../../lock-slot/entities/lock-slot.entity';
import { Request } from 'express';

@Injectable()
export class PutKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getKeyUseCase: GetKeyUseCase,
  ) {}

  async execute(putKeyDto: PutKeyDto): Promise<{ data: Key }> {
    try {
      // INPUT DESTRUCTURE

      const { id, methodId, lockSlotId, ...updateData } = putKeyDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id.`,
        );
      }

      // GET EXISTING KEY

      let existingKey: Key;
      try {
        const response = await this.getKeyUseCase.execute({ id });
        existingKey = response.data;
      } catch (error) {
        this.logger.warn('PUT /keys', error.message);
        throw new NotFoundException(`Key not found.`);
      }

      // VALIDATE ISACTIVE STATE

      if (updateData.isActive !== undefined) {
        if (updateData.isActive === existingKey.isActive) {
          throw new BadRequestException(
            `Key is already ${updateData.isActive ? 'active' : 'inactive'}.`,
          );
        }
      }

      // VALIDATE RELATIONS

      if (methodId && methodId !== existingKey.methodId) {
        const methodRepository: Repository<Method> =
          await this.repositoryService.getRepository(Method);

        const method = await methodRepository.findOne({
          where: { id: methodId },
        });
        if (!method) {
          throw new UnprocessableEntityException(
            `Method with ID ${methodId} not found.`,
          );
        }
      }

      if (lockSlotId && lockSlotId !== existingKey.lockSlotId) {
        const lockSlotRepository: Repository<LockSlot> =
          await this.repositoryService.getRepository(LockSlot);

        const lockSlot = await lockSlotRepository.findOne({
          where: { id: lockSlotId },
        });
        if (!lockSlot) {
          throw new UnprocessableEntityException(
            `LockSlot with ID ${lockSlotId} not found.`,
          );
        }
      }

      // VALIDATE DATES

      if (updateData.validFrom && updateData.validTo) {
        const validFromDate = new Date(updateData.validFrom);
        const validToDate = new Date(updateData.validTo);

        if (validFromDate >= validToDate) {
          throw new BadRequestException(
            `validFrom date must be before validTo date.`,
          );
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0 && !methodId && !lockSlotId) {
        throw new BadRequestException(`No data was provided for updating.`);
      }

      // REPOSITORY

      const keyRepository: Repository<Key> =
        await this.repositoryService.getRepository(Key);

      // UPDATE

      const updatedKey = await keyRepository.save({
        ...existingKey,
        ...updateData,
        methodId: methodId || existingKey.methodId,
        lockSlotId: lockSlotId || existingKey.lockSlotId,
        validFrom: updateData.validFrom
          ? new Date(updateData.validFrom)
          : existingKey.validFrom,
        validTo: updateData.validTo
          ? new Date(updateData.validTo)
          : existingKey.validTo,
      } as Key);

      // RESPONSE

      return { data: updatedKey };
    } catch (error) {
      throw error;
    }
  }
}
