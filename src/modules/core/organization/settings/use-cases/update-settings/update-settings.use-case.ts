import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import {
  isRootRoleName,
  resolveUserRoleName,
} from 'src/modules/core/iam/iam-root-protection';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Settings } from '../../entities/settings.entity';
import { stripMarketplaceExtensionFlags } from '../../shared/marketplace-extension-flags.util';
import { GetSettingsUseCase } from '../get-settings/get-settings.use-case';
import { UpdateSettingsDto } from './update-settings.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateSettingsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(
    updateSettingsDto: UpdateSettingsDto,
  ): Promise<CommonSingleResponseDto<Settings>> {
    // INPUT DESTRUCTURE

    const { id } = updateSettingsDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING EXTENSION SETTINGS

    let existingSettings: Settings;
    try {
      const response = await this.getSettingsUseCase.execute({ id });
      existingSettings = response.data;
    } catch (error) {
      this.logger.warn('PUT /settings', error.message);
      throw new NotFoundException(`Settings not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    const { id: _, ...updateData } = updateSettingsDto;

    const roleName = resolveUserRoleName(this.requestContext.currentUser ?? {});
    if (!isRootRoleName(roleName)) {
      stripMarketplaceExtensionFlags(updateData);
    }

    if (Object.keys(updateData).length === 0) {
      return {
        data: existingSettings,
      };
    }

    // REPOSITORY

    const settingsRepository: Repository<Settings> =
      await this.repositoryService.getRepository(Settings);

    // UPDATE

    await RepositoryUtils.update({
      repository: settingsRepository,
      criteria: id,
      partialEntity: updateData,
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED EXTENSION SETTINGS
    const updatedSettingsResponse = await this.getSettingsUseCase.execute({
      id,
    });
    const updated = updatedSettingsResponse.data;

    // RESPONSE

    return {
      data: updated,
    };
  }
}
