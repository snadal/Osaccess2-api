import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { ExtensionSettings } from '../../entities/extension-settings.entity';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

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
