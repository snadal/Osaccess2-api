import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Key } from '../../entities/key.entity';
import { GetKeyUseCase } from '../../queries/get-key/get-key.use-case';
import { PutKeyDto } from './put-key.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Method } from '../../../method/entities/method.entity';
import { LockSlot } from '../../../lock-slot/entities/lock-slot.entity';

@Injectable()
export class PutKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getKeyUseCase: GetKeyUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putKeyDto: PutKeyDto): Promise<Key> {
    try {
      // INPUT DESTRUCTURE

      const { id, methodId, lockSlotId, ...updateData } = putKeyDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id ${this.request.requestId}`,
        );
      }

      // GET EXISTING KEY

      let existingKey: Key;
      try {
        existingKey = await this.getKeyUseCase.execute({ id });
      } catch (error) {
        this.logger.warn('PUT /keys', error.message);
        throw new NotFoundException(
          `Key with ID ${id} not found. ${this.request.requestId} `,
        );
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
            `Method with ID ${methodId} not found. ${this.request.requestId}`,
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
            `LockSlot with ID ${lockSlotId} not found. ${this.request.requestId}`,
          );
        }
      }

      // VALIDATE DATES

      if (updateData.validFrom && updateData.validTo) {
        const validFromDate = new Date(updateData.validFrom);
        const validToDate = new Date(updateData.validTo);

        if (validFromDate >= validToDate) {
          throw new BadRequestException(
            `validFrom date must be before validTo date. ${this.request.requestId}`,
          );
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0 && !methodId && !lockSlotId) {
        throw new BadRequestException(
          `No data was provided for updating. ${this.request.requestId}`,
        );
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

      return updatedKey;
    } catch (error) {
      throw error;
    }
  }
}
