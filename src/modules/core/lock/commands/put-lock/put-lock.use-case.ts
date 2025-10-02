import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';
import { Lock } from '../../entities/lock.entity';
import { GetLockUseCase } from '../../queries/get-lock/get-lock.use-case';
import { PutLockDto } from './put-lock.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class PutLockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getLockUseCase: GetLockUseCase,
  ) {}

  async execute(putLockDto: PutLockDto): Promise<{ data: Lock }> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putLockDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id `,
        );
      }

      // GET EXISTING LOCK

      let existingLock: Lock;
      try {
        const response = await this.getLockUseCase.execute({ id });
        existingLock = response.data;
      } catch (error) {
        this.logger.warn('PUT /locks', error.message);
        throw new NotFoundException(`Lock not found.`);
      }

      // VALIDATE ISACTIVE STATE

      if (updateData.isActive !== undefined) {
        if (updateData.isActive === existingLock.isActive) {
          throw new BadRequestException(
            `Lock is already ${updateData.isActive ? 'active' : 'inactive'}.`,
          );
        }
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
            `Lock with externalId ${updateData.externalId} already exists.`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('PUT /locks', error.message);
            throw new ConflictException(
              `Lock with externalId ${updateData.externalId} already exists.`,
            );
          }
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(`No data was provided for updating.`);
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

      return { data: updatedLock };
    } catch (error) {
      throw error;
    }
  }
}
