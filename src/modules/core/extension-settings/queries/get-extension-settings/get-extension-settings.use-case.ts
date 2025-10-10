import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { ExtensionSettings } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { GetExtensionSettingsDto } from 'src/modules/core/extension-settings/queries/get-extension-settings/get-extension-settings.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetExtensionSettingsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(
    getExtensionSettingsDto: GetExtensionSettingsDto,
  ): Promise<{ data: ExtensionSettings }> {
    try {
      // INPUT DESTRUCTURE
      const { id } = getExtensionSettingsDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException(
          `Missing required fields. Please provide id`,
        );
      }

      // REPOSITORY
      const extensionSettingsRepository: Repository<ExtensionSettings> =
        await this.repositoryService.getRepository(ExtensionSettings);

      // FIND EXISTING EXTENSION SETTINGS
      const existingExtensionSettings =
        await extensionSettingsRepository.findOne({
          where: { id },
        });
      if (!existingExtensionSettings) {
        throw new NotFoundException(
          `Extension settings with ID ${id} not found.`,
        );
      }

      // RESPONSE
      return {
        data: existingExtensionSettings,
      };
    } catch (error) {
      this.logger.error('Error getting extension settings', error);
      throw error;
    }
  }
}
