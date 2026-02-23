import { forwardRef, Module } from '@nestjs/common';
import { UsersModule } from 'src/modules/core/users/users.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateShedulerController } from './use-cases/create-sheduler/create-sheduler.controller';
import { CreateShedulerUseCase } from './use-cases/create-sheduler/create-sheduler.use-case';
import { DeleteShedulerController } from './use-cases/delete-sheduler/delete-sheduler.controller';
import { DeleteShedulerUseCase } from './use-cases/delete-sheduler/delete-sheduler.use-case';
import { GetShedulerController } from './use-cases/get-sheduler/get-sheduler.controller';
import { GetShedulerUseCase } from './use-cases/get-sheduler/get-sheduler.use-case';
import { ListShedulersController } from './use-cases/list-shedulers/list-shedulers.controller';
import { ListShedulersUseCase } from './use-cases/list-shedulers/list-shedulers.use-case';
import { UpdateShedulerController } from './use-cases/update-sheduler/update-sheduler.controller';
import { UpdateShedulerUseCase } from './use-cases/update-sheduler/update-sheduler.use-case';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    forwardRef(() => UsersModule),
  ],
  controllers: [
    CreateShedulerController,
    GetShedulerController,
    ListShedulersController,
    UpdateShedulerController,
    DeleteShedulerController,
  ],
  providers: [
    CreateShedulerUseCase,
    GetShedulerUseCase,
    ListShedulersUseCase,
    UpdateShedulerUseCase,
    DeleteShedulerUseCase,
  ],
  exports: [
    CreateShedulerUseCase,
    GetShedulerUseCase,
    ListShedulersUseCase,
    UpdateShedulerUseCase,
    DeleteShedulerUseCase,
  ],
})
export class ShedulersModule {}
