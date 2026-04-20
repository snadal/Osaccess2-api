import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateExtensionSettingsController } from './use-cases/create-extension-settings/create-extension-settings.controller';
import { CreateExtensionSettingsUseCase } from './use-cases/create-extension-settings/create-extension-settings.use-case';
import { DeleteExtensionSettingsController } from './use-cases/delete-extension-settings/delete-extension-settings.controller';
import { DeleteExtensionSettingsUseCase } from './use-cases/delete-extension-settings/delete-extension-settings.use-case';
import { GetExtensionSettingsController } from './use-cases/get-extension-settings/get-extension-settings.controller';
import { GetExtensionSettingsUseCase } from './use-cases/get-extension-settings/get-extension-settings.use-case';
import { ListExtensionSettingsController } from './use-cases/list-extension-settings/list-extension-settings.controller';
import { ListExtensionSettingsUseCase } from './use-cases/list-extension-settings/list-extension-settings.use-case';
import { UpdateExtensionSettingsController } from './use-cases/update-extension-settings/update-extension-settings.controller';
import { UpdateExtensionSettingsUseCase } from './use-cases/update-extension-settings/update-extension-settings.use-case';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [
    CreateExtensionSettingsController,
    GetExtensionSettingsController,
    ListExtensionSettingsController,
    UpdateExtensionSettingsController,
    DeleteExtensionSettingsController,
  ],
  providers: [
    CreateExtensionSettingsUseCase,
    GetExtensionSettingsUseCase,
    ListExtensionSettingsUseCase,
    UpdateExtensionSettingsUseCase,
    DeleteExtensionSettingsUseCase,
  ],
  exports: [
    CreateExtensionSettingsUseCase,
    GetExtensionSettingsUseCase,
    ListExtensionSettingsUseCase,
    UpdateExtensionSettingsUseCase,
    DeleteExtensionSettingsUseCase,
  ],
})
export class ExtensionSettingsModule {}
