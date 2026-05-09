import { Module } from '@nestjs/common';
import { CreateCardReaderController } from 'src/modules/core/facilities/devices/card-readers/use-cases/create-card-reader/create-card-reader.controller';
import { CreateCardReaderUseCase } from 'src/modules/core/facilities/devices/card-readers/use-cases/create-card-reader/create-card-reader.use-case';
import { DeleteCardReaderController } from 'src/modules/core/facilities/devices/card-readers/use-cases/delete-card-reader/delete-card-reader.controller';
import { DeleteCardReaderUseCase } from 'src/modules/core/facilities/devices/card-readers/use-cases/delete-card-reader/delete-card-reader.use-case';
import { GetCardReaderController } from 'src/modules/core/facilities/devices/card-readers/use-cases/get-card-reader/get-card-reader.controller';
import { GetCardReaderUseCase } from 'src/modules/core/facilities/devices/card-readers/use-cases/get-card-reader/get-card-reader.use-case';
import { ListCardReadersController } from 'src/modules/core/facilities/devices/card-readers/use-cases/list-card-readers/list-card-readers.controller';
import { ListCardReadersUseCase } from 'src/modules/core/facilities/devices/card-readers/use-cases/list-card-readers/list-card-readers.use-case';
import { UpdateCardReaderController } from 'src/modules/core/facilities/devices/card-readers/use-cases/update-card-reader/update-card-reader.controller';
import { UpdateCardReaderUseCase } from 'src/modules/core/facilities/devices/card-readers/use-cases/update-card-reader/update-card-reader.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [
    CreateCardReaderController,
    GetCardReaderController,
    ListCardReadersController,
    UpdateCardReaderController,
    DeleteCardReaderController,
  ],
  providers: [
    CreateCardReaderUseCase,
    GetCardReaderUseCase,
    ListCardReadersUseCase,
    UpdateCardReaderUseCase,
    DeleteCardReaderUseCase,
  ],
  exports: [
    CreateCardReaderUseCase,
    GetCardReaderUseCase,
    ListCardReadersUseCase,
    UpdateCardReaderUseCase,
    DeleteCardReaderUseCase,
  ],
})
export class CardReadersModule {}
