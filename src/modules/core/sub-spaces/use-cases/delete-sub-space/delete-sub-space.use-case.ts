import { Injectable, Scope } from '@nestjs/common';
import { SubSpace } from 'src/modules/core/sub-spaces/entities/sub-space.entity';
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

    // FIND EXISTING MODEL

    const existingSubSpace = await RepositoryUtils.getEntityByFieldName({
      repository: subSpaceRepository,
      id,
      logger: this.logger,
    });

    // SOFT DELETE MODEL

    if (existingSubSpace.isActive) {
      existingSubSpace.isActive = false;
      await RepositoryUtils.save({
        repository: subSpaceRepository,
        entity: existingSubSpace,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE

    return { data: { message: 'SubSpace deleted successfully' } };
  }
}
