import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Lock } from '../../entities/lock.entity';
import { GetLockUseCase } from '../../queries/get-lock/get-lock.use-case';
import { PutLockDto } from './put-lock.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable()
export class PutLockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getLockUseCase: GetLockUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putLockDto: PutLockDto): Promise<Lock> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putLockDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id ${this.request.requestId}`,
        );
      }

      // GET EXISTING LOCK

      let existingLock: Lock;
      try {
        existingLock = await this.getLockUseCase.execute({ id });
      } catch (error) {
        this.logger.warn('PUT /locks', error.message);
        throw new NotFoundException(
          `Lock with ID ${id} not found. ${this.request.requestId} `,
        );
      }

      // EXTERNAL ID CONFLICT VALIDATION

      if (
        updateData.externalId &&
        updateData.externalId !== existingLock.externalId
      ) {
        try {
          await this.getLockUseCase.execute({
            externalId: Number(updateData.externalId),
          });
          throw new ConflictException(
            `Lock with externalId ${updateData.externalId} already exists. ${this.request.requestId}`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('PUT /locks', error.message);
            throw new ConflictException(
              `Lock with externalId ${updateData.externalId} already exists. ${this.request.requestId}`,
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

      const lockRepository: Repository<Lock> =
        await this.repositoryService.getRepository(Lock);

      // UPDATE

      const updatedLock = await lockRepository.save({
        ...existingLock,
        ...updateData,
      } as Lock);

      // RESPONSE

      return updatedLock;
    } catch (error) {
      throw error;
    }
  }
}
