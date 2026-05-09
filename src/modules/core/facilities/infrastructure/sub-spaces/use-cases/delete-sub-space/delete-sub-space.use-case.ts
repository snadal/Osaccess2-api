import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { DeleteLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/delete-lock-slot/delete-lock-slot.use-case';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { DeleteSubSpaceDto } from './delete-sub-space.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteSubSpaceUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    @Inject(forwardRef(() => DeleteLockSlotUseCase))
    private readonly deleteLockSlotUseCase: DeleteLockSlotUseCase,
  ) {}

  async execute(
    deleteSubSpaceDto: DeleteSubSpaceDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteSubSpaceDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const subSpaceRepository: Repository<SubSpace> =
      await this.repositoryService.getRepository(SubSpace);

    // FIND EXISTING MODEL WITH LOCK_SLOTS RELATION

    const existingSubSpace = await subSpaceRepository.findOne({
      where: { id, isActive: true },
      relations: ['lockSlots'],
    });

    if (!existingSubSpace) {
      throw new NotFoundException(`SubSpace with id ${id} not found.`);
    }

    // DELETE CHILD LOCK SLOTS FIRST (CASCADE)
    const lockSlots = existingSubSpace.lockSlots ?? [];
    if (lockSlots.length > 0) {
      await Promise.all(
        lockSlots.map(async lockSlot => {
          try {
            await this.deleteLockSlotUseCase.execute({ id: lockSlot.id });
          } catch (error) {
            if (error instanceof NotFoundException) {
              return;
            }
            this.logger.error('DELETE /sub-spaces', error.message, error.stack);
            throw error;
          }
        }),
      );
    }

    // SOFT DELETE SUB SPACE

    existingSubSpace.isActive = false;
    existingSubSpace.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: subSpaceRepository,
      entity: existingSubSpace,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'SubSpace deleted successfully' } };
  }
}
