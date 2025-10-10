import { Module } from '@nestjs/common';
import { DeleteExtensionSettingsController } from 'src/modules/core/extension-settings/commands/delete-extension-settings/delete-extension-settings.controller';
import { DeleteExtensionSettingsUseCase } from 'src/modules/core/extension-settings/commands/delete-extension-settings/delete-extension-settings.use-case';
// Commands
import { PostExtensionSettingsController } from 'src/modules/core/extension-settings/commands/post-extension-settings/post-extension-settings.controller';
import { PostExtensionSettingsUseCase } from 'src/modules/core/extension-settings/commands/post-extension-settings/post-extension-settings.use-case';
import { PutExtensionSettingsController } from 'src/modules/core/extension-settings/commands/put-extension-settings/put-extension-settings.controller';
import { PutExtensionSettingsUseCase } from 'src/modules/core/extension-settings/commands/put-extension-settings/put-extension-settings.use-case';
// Queries
import { GetExtensionSettingsController } from 'src/modules/core/extension-settings/queries/get-extension-settings/get-extension-settings.controller';
import { GetExtensionSettingsUseCase } from 'src/modules/core/extension-settings/queries/get-extension-settings/get-extension-settings.use-case';
import { GetExtensionSettingsListController } from 'src/modules/core/extension-settings/queries/get-extension-settings-list/get-extension-settings-list.controller';
import { GetExtensionSettingsListUseCase } from 'src/modules/core/extension-settings/queries/get-extension-settings-list/get-extension-settings-list.use-case';
import { LogModule } from 'src/modules/core/log/log.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';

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
