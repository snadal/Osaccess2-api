import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { KEY_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetKeyUseCase } from '../../queries/get-key/get-key.use-case';
import { DeleteKeyDto } from './delete-key.dto';
import { Key } from '../../entities/key.entity';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class DeleteKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getKeyUseCase: GetKeyUseCase,
  ) {}

  async execute(deleteKeyDto: DeleteKeyDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id, cascade = true } = deleteKeyDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `Key ID is required. ${this.request.requestId}`,
        );
      }

      // REPOSITORIES

      const keyRepository: Repository<Key> =
        await this.repositoryService.getRepository(Key);

      // VALIDATE KEY EXISTS

      const key = await this.getKeyUseCase.execute({
        id,
        include: [KEY_ENTITY_INCLUDE_ENUM.LOCK_SLOT],
      });

      if (!key) {
        throw new NotFoundException(
          `Key with id ${id} not found or already deleted. ${this.request.requestId}`,
        );
      }

      // SOFT DELETE KEY

      key.isActive = false;
      await keyRepository.save(key);

      // CASCADE DELETE RELATED ENTITIES

      if (cascade && key.lockSlot) {
        // Soft delete the associated lock slot
        const lockSlotRepository: Repository<LockSlot> =
          await this.repositoryService.getRepository(LockSlot);

        const lockSlot = await lockSlotRepository.findOne({
          where: { id: key.lockSlot.id, isActive: true },
        });

        if (lockSlot) {
          lockSlot.isActive = false;
          await lockSlotRepository.save(lockSlot);
        }
      }

      // RESPONSE

      return {
        message: `Key with id ${id} has been successfully deleted${cascade ? ' along with its related entities' : ''}.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /keys', error.message);
      throw error;
    }
  }
}
