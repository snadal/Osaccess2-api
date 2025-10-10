import { Injectable, Scope } from '@nestjs/common';
import { ExtensionSettings } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetExtensionSettingsListUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(): Promise<{ data: ExtensionSettings[] }> {
    try {
      // REPOSITORY
      const extensionSettingsRepository: Repository<ExtensionSettings> =
        await this.repositoryService.getRepository(ExtensionSettings);

      // FIND ALL EXTENSION SETTINGS
      const extensionSettingsList = await extensionSettingsRepository.find();

      // RESPONSE
      return {
        data: extensionSettingsList,
      };
    } catch (error) {
      this.logger.error('Error getting extension settings list', error);
      throw error;
    }
  }
}
