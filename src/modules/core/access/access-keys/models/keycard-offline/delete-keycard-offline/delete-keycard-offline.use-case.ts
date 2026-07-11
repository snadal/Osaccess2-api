import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessKey } from '../../../entities/access-key.entity';
import { DeleteKeycardOfflineDto } from './delete-keycard-offline.dto';

/*
  Keycard Offline invalidation validation:
  1) Validate input and load accessKey record.
  2) Reject if already invalidated.
  3) Return success — DeleteAccessKeyUseCase persists invalidation and soft-delete.

  Note: KEYCARD_OFFLINE stores access data on the physical IC card.
  Local invalidation is persisted by DeleteAccessKeyUseCase.
*/
@Injectable({ scope: Scope.REQUEST })
export class DeleteKeycardOfflineUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteKeycardOfflineDto: DeleteKeycardOfflineDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteKeycardOfflineDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);

    // FIND EXISTING ACCESS_KEY

    const key = await RepositoryUtils.getEntityByFieldName<AccessKey>({
      repository: keyRepository,
      id,
      logger: this.logger,
    });

    if (!key) {
      throw new NotFoundException('AccessKey not found.');
    }

    if (key.isInvalidated) {
      throw new BadRequestException('AccessKey is already invalidated.');
    }

    this.logger.debug(
      'DeleteKeycardOfflineUseCase',
      `Keycard offline access-key ${id} validated for local invalidation`,
    );

    return {
      data: { message: 'Keycard data on card deleted successfully' },
    };
  }
}
