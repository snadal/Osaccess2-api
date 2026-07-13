import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { CommonModule } from 'src/shared/common/common.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateSettingsController } from './use-cases/create-settings/create-settings.controller';
import { CreateSettingsUseCase } from './use-cases/create-settings/create-settings.use-case';
import { DeleteSettingsController } from './use-cases/delete-settings/delete-settings.controller';
import { DeleteSettingsUseCase } from './use-cases/delete-settings/delete-settings.use-case';
import { GetSettingsController } from './use-cases/get-settings/get-settings.controller';
import { GetSettingsUseCase } from './use-cases/get-settings/get-settings.use-case';
import { ListSettingsController } from './use-cases/list-settings/list-settings.controller';
import { ListSettingsUseCase } from './use-cases/list-settings/list-settings.use-case';
import { UpdateSettingsController } from './use-cases/update-settings/update-settings.controller';
import { UpdateSettingsUseCase } from './use-cases/update-settings/update-settings.use-case';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule, CommonModule],
  controllers: [
    CreateSettingsController,
    GetSettingsController,
    ListSettingsController,
    UpdateSettingsController,
    DeleteSettingsController,
  ],
  providers: [
    CreateSettingsUseCase,
    GetSettingsUseCase,
    ListSettingsUseCase,
    UpdateSettingsUseCase,
    DeleteSettingsUseCase,
  ],
  exports: [
    CreateSettingsUseCase,
    GetSettingsUseCase,
    ListSettingsUseCase,
    UpdateSettingsUseCase,
    DeleteSettingsUseCase,
  ],
})
export class SettingsModule {}
