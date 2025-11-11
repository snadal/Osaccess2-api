import { Module } from '@nestjs/common';
import { CreateApiKeyController } from 'src/modules/core/api-keys/use-cases/create-api-key/create-api-key.controller';
import { CreateApiKeyUseCase } from 'src/modules/core/api-keys/use-cases/create-api-key/create-api-key.use-case';
import { DeleteApiKeyController } from 'src/modules/core/api-keys/use-cases/delete-api-key/delete-api-key.controller';
import { DeleteApiKeyUseCase } from 'src/modules/core/api-keys/use-cases/delete-api-key/delete-api-key.use-case';
import { GetApiKeyController } from 'src/modules/core/api-keys/use-cases/get-api-key/get-api-key.controller';
import { GetApiKeyUseCase } from 'src/modules/core/api-keys/use-cases/get-api-key/get-api-key.use-case';
import { ListApiKeysController } from 'src/modules/core/api-keys/use-cases/list-api-keys/list-api-keys.controller';
import { ListApiKeysUseCase } from 'src/modules/core/api-keys/use-cases/list-api-keys/list-api-keys.use-case';
import { UpdateApiKeyController } from 'src/modules/core/api-keys/use-cases/update-api-key/update-api-key.controller';
import { UpdateApiKeyUseCase } from 'src/modules/core/api-keys/use-cases/update-api-key/update-api-key.use-case';
import { UsersModule } from 'src/modules/core/users/users.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule, UsersModule],
  controllers: [
    CreateApiKeyController,
    GetApiKeyController,
    ListApiKeysController,
    UpdateApiKeyController,
    DeleteApiKeyController,
  ],
  providers: [
    CreateApiKeyUseCase,
    GetApiKeyUseCase,
    ListApiKeysUseCase,
    UpdateApiKeyUseCase,
    DeleteApiKeyUseCase,
  ],
  exports: [
    CreateApiKeyUseCase,
    GetApiKeyUseCase,
    ListApiKeysUseCase,
    UpdateApiKeyUseCase,
    DeleteApiKeyUseCase,
  ],
})
export class ApiKeysModule {}
