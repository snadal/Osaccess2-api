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
import { Lock } from '../../entities/lock.entity';
import { GetLockUseCase } from '../../queries/get-lock/get-lock.use-case';
import { PutLockDto } from './put-lock.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PutLockUseCase {
  constructor(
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
        throw new BadRequestException('Missing required ID field');
      }

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException('No data provided for update');
      }

      // GET EXISTING LOCK

      let existingLock: Lock = null;

      try {
        existingLock = await this.getLockUseCase.execute({ id });
      } catch (error) {
        if (error instanceof NotFoundException) {
          this.logger.warn('PUT /locks', `Lock with ID ${id} not found`);
          throw new UnprocessableEntityException(
            `Lock with ID ${id} not found.`,
          );
        }
        throw error;
      }

      if (!existingLock) {
        throw new UnprocessableEntityException(
          'The provided lock must exist and be of the correct type.',
        );
      }

      // CONFLICT VALIDATION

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
            throw new UnprocessableEntityException(
              `Lock with externalId ${updateData.externalId} already exists.`,
            );
          }
        }
      }

      // REPOSITORY

      const lockRepository: Repository<Lock> =
        await this.repositoryService.getRepository(Lock);

      // UPDATE MODEL

      const updatedLockModel = {
        ...existingLock,
        ...updateData,
      };

      // SAVE MODEL TO DATABASE

      const savedLock = await lockRepository.save(updatedLockModel as Lock);

      // RESPONSE

      return savedLock;
    } catch (error) {
      throw error;
    }
  }
}
