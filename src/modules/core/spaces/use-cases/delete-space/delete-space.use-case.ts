import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { DeleteSpaceDto } from 'src/modules/core/spaces/use-cases/delete-space/delete-space.dto';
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

    // FIND EXISTING MODEL
    const existingSpace = await RepositoryUtils.getEntityByFieldName({
      repository: spaceRepository,
      id,
      logger: this.logger,
    });

    // SOFT DELETE MODEL
    if (existingSpace.isActive) {
      existingSpace.isActive = false;
      await RepositoryUtils.save({
        repository: spaceRepository,
        entity: existingSpace,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE
    return { data: { message: 'Space deleted successfully' } };
  }
}
