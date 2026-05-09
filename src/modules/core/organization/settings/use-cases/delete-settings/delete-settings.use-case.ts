import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Settings } from '../../entities/settings.entity';
import { DeleteSettingsDto } from './delete-settings.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteSettingsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteSettingsDto: DeleteSettingsDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteSettingsDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const settingsRepository: Repository<Settings> =
      await this.repositoryService.getRepository(Settings);

    // FIND EXISTING MODEL (only active extension settings)

    const existingSettings = await settingsRepository.findOne(
      {
        where: { id, isActive: true },
      },
    );

    if (!existingSettings) {
      throw new NotFoundException(
        `Settings with id ${id} not found.`,
      );
    }

    // SOFT DELETE MODEL

    existingSettings.isActive = false;
    existingSettings.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: settingsRepository,
      entity: existingSettings,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'Settings deleted successfully' } };
  }
}
