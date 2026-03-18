import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Lock } from 'src/modules/core/locks/entities/lock.entity';
import { GetLockUseCase } from 'src/modules/core/locks/use-cases/get-lock/get-lock.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { UpdateLockDto } from './update-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateLockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getLockUseCase: GetLockUseCase,
  ) {}

  async execute(updateLockDto: UpdateLockDto): Promise<{ data: Lock }> {
    // INPUT DESTRUCTURING

    const { id, ...updateData } = updateLockDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING LOCK

    let existingLock: Lock;
    try {
      const response = await this.getLockUseCase.execute({ id });
      existingLock = response.data;
    } catch (error) {
      this.logger.warn('PUT /locks', error.message);
      throw new NotFoundException(`Lock not found.`);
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
      return {
        data: existingLock,
      };
    }

    // REPOSITORY

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    // UPDATE

    await RepositoryUtils.update({
      repository: lockRepository,
      criteria: id,
      partialEntity: updateData,
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED LOCK
    const updatedLockResponse = await this.getLockUseCase.execute({ id });
    const updated = updatedLockResponse.data;

    // RESPONSE

    return { data: updated };
  }
}
