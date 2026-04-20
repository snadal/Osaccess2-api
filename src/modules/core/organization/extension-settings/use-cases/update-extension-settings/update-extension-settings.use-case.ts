import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { ExtensionSettings } from '../../entities/extension-settings.entity';
import { GetExtensionSettingsUseCase } from '../get-extension-settings/get-extension-settings.use-case';
import { UpdateExtensionSettingsDto } from './update-extension-settings.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateExtensionSettingsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getExtensionSettingsUseCase: GetExtensionSettingsUseCase,
  ) {}

  async execute(
    updateExtensionSettingsDto: UpdateExtensionSettingsDto,
  ): Promise<CommonSingleResponseDto<ExtensionSettings>> {
    // INPUT DESTRUCTURE

    const { id } = updateExtensionSettingsDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING EXTENSION SETTINGS

    let existingExtensionSettings: ExtensionSettings;
    try {
      const response = await this.getExtensionSettingsUseCase.execute({ id });
      existingExtensionSettings = response.data;
    } catch (error) {
      this.logger.warn('PUT /extension-settings', error.message);
      throw new NotFoundException(`Extension settings not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    const { id: _, ...updateData } = updateExtensionSettingsDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingExtensionSettings,
      };
    }

    // REPOSITORY

    const extensionSettingsRepository: Repository<ExtensionSettings> =
      await this.repositoryService.getRepository(ExtensionSettings);

    // UPDATE

    await RepositoryUtils.update({
      repository: extensionSettingsRepository,
      criteria: id,
      partialEntity: updateData,
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED EXTENSION SETTINGS
    const updatedExtensionSettingsResponse =
      await this.getExtensionSettingsUseCase.execute({ id });
    const updated = updatedExtensionSettingsResponse.data;

    // RESPONSE

    return {
      data: updated,
    };
  }
}
