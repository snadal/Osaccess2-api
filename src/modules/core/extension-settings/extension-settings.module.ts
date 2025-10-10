import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { LogModule } from '../log/log.module';

// Commands
import { PostExtensionSettingsController } from './commands/post-extension-settings/post-extension-settings.controller';
import { PostExtensionSettingsUseCase } from './commands/post-extension-settings/post-extension-settings.use-case';

import { DeleteExtensionSettingsController } from './commands/delete-extension-settings/delete-extension-settings.controller';
import { DeleteExtensionSettingsUseCase } from './commands/delete-extension-settings/delete-extension-settings.use-case';

import { PutExtensionSettingsUseCase } from './commands/put-extension-settings/put-extension-settings.use-case';
import { PutExtensionSettingsController } from './commands/put-extension-settings/put-extension-settings.controller';

// Queries
import { GetExtensionSettingsController } from './queries/get-extension-settings/get-extension-settings.controller';
import { GetExtensionSettingsUseCase } from './queries/get-extension-settings/get-extension-settings.use-case';

import { GetExtensionSettingsListUseCase } from './queries/get-extension-settings-list/get-extension-settings-list.use-case';
import { GetExtensionSettingsListController } from './queries/get-extension-settings-list/get-extension-settings-list.controller';

@Module({
  imports: [RepositoryModule, LogModule],
  controllers: [
    PostExtensionSettingsController,
    PutExtensionSettingsController,
    DeleteExtensionSettingsController,
    GetExtensionSettingsController,
    GetExtensionSettingsListController,
  ],
  providers: [
    PostExtensionSettingsUseCase,
    PutExtensionSettingsUseCase,
    DeleteExtensionSettingsUseCase,
    GetExtensionSettingsUseCase,
    GetExtensionSettingsListUseCase,
  ],
  exports: [
    PostExtensionSettingsUseCase,
    PutExtensionSettingsUseCase,
    DeleteExtensionSettingsUseCase,
    GetExtensionSettingsUseCase,
    GetExtensionSettingsListUseCase,
  ],
})
export class ExtensionSettingsModule {}
