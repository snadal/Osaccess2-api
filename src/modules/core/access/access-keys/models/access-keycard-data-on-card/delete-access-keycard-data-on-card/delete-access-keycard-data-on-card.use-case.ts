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
import { DeleteAccessKeycardDataOnCardDto } from './delete-access-keycard-data-on-card.dto';

/*
  AccessKeycard Data On Card deletion flow (step-by-step):
  1) Validate input and load accessKey record.
  2) Mark the accessKey as invalidated so the card no longer grants access.
  3) Return success.

  Note: ACCESS_KEYCARD_DATA_ON_CARD stores access data on the physical IC card.
  Remote revocation is done by invalidating the accessKey record; the card reader
  will reject accessKeys with invalidatedAt set.
*/
@Injectable({ scope: Scope.REQUEST })
export class DeleteAccessKeycardDataOnCardUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteAccessKeycardDataOnCardDto: DeleteAccessKeycardDataOnCardDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteAccessKeycardDataOnCardDto;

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

    // INVALIDATE ACCESS_KEY

    this.logger.debug(
      'DeleteAccessKeycardDataOnCardUseCase',
      `Invalidating access-keycard data on card access-key ${id}`,
    );

    await RepositoryUtils.update({
      repository: keyRepository,
      criteria: id,
      partialEntity: {
        isInvalidated: true,
        invalidatedAt: new Date(),
        isActive: false,
      },
      operation: 'invalidating',
      logger: this.logger,
    });

    this.logger.debug(
      'DeleteAccessKeycardDataOnCardUseCase',
      `AccessKeycard data on card access-key ${id} invalidated successfully`,
    );

    return {
      data: { message: 'AccessKeycard data on card deleted successfully' },
    };
  }
}
