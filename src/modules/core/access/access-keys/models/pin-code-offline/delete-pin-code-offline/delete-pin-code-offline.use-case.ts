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
import { DeletePinCodeOfflineDto } from './delete-pin-code-offline.dto';

/*
  Offline PIN invalidation validation (local-only, no Omnilock call):
  1) Validate input and load the access key.
  2) Reject if the key is already invalidated.
  3) Return success — DeleteAccessKeyUseCase persists invalidation and soft-delete.

  Unlike PIN_CODE_ONLINE, offline PINs are generated on-device and revoked locally.
*/
@Injectable({ scope: Scope.REQUEST })
export class DeletePinCodeOfflineUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deletePinCodeOfflineDto: DeletePinCodeOfflineDto,
  ): Promise<CommonDeleteResponseDto> {
    const { id } = deletePinCodeOfflineDto;

    ValidationUtils.validateRequiredFields({ id });

    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);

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
      'DeletePinCodeOfflineUseCase',
      `Pin code offline access-key ${id} validated for local invalidation`,
    );

    return {
      data: { message: 'Pin code offline deleted successfully' },
    };
  }
}
