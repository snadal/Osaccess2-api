import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { DeleteSpaceDto } from 'src/modules/core/spaces/use-cases/delete-space/delete-space.dto';
import { DeleteSubSpaceUseCase } from 'src/modules/core/sub-spaces/use-cases/delete-sub-space/delete-sub-space.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class DeleteSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    @Inject(forwardRef(() => DeleteSubSpaceUseCase))
    private readonly deleteSubSpaceUseCase: DeleteSubSpaceUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteSpaceDto: DeleteSpaceDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING
    const { id } = deleteSpaceDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY
    const spaceRepository: Repository<Space> =
      await this.repositoryService.getRepository(Space);

    // FIND EXISTING MODEL WITH SUB_SPACES RELATION
    const existingSpace = await spaceRepository.findOne({
      where: { id, isActive: true },
      relations: ['subSpaces'],
    });

    if (!existingSpace) {
      throw new NotFoundException(`Space with id ${id} not found.`);
    }

    // DELETE CHILD SUB SPACES FIRST (CASCADE)
    const subSpaces = existingSpace.subSpaces ?? [];
    if (subSpaces.length > 0) {
      await Promise.all(
        subSpaces.map(async subSpace => {
          try {
            await this.deleteSubSpaceUseCase.execute({ id: subSpace.id });
          } catch (error) {
            if (error instanceof NotFoundException) {
              return;
            }
            this.logger.error('DELETE /spaces', error.message, error.stack);
            throw error;
          }
        }),
      );
    }

    // SOFT DELETE SPACE
    existingSpace.isActive = false;
    existingSpace.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: spaceRepository,
      entity: existingSpace,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE
    return { data: { message: 'Space deleted successfully' } };
  }
}
