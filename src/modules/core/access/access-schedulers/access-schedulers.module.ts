import { forwardRef, Module } from '@nestjs/common';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

// import { CreateSchedulerController } from './use-cases/create-scheduler/create-scheduler.controller';
import { CreateSchedulerUseCase } from './use-cases/create-scheduler/create-scheduler.use-case';
// import { DeleteSchedulerController } from './use-cases/delete-scheduler/delete-scheduler.controller';
import { DeleteSchedulerUseCase } from './use-cases/delete-scheduler/delete-scheduler.use-case';
// import { GetSchedulerController } from './use-cases/get-scheduler/get-scheduler.controller';
import { GetSchedulerUseCase } from './use-cases/get-scheduler/get-scheduler.use-case';
// import { ListSchedulersController } from './use-cases/list-schedulers/list-schedulers.controller';
import { ListSchedulersUseCase } from './use-cases/list-schedulers/list-schedulers.use-case';
// import { UpdateSchedulerController } from './use-cases/update-scheduler/update-scheduler.controller';
import { UpdateSchedulerUseCase } from './use-cases/update-scheduler/update-scheduler.use-case';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    forwardRef(() => UsersModule),
  ],
  // controllers: [
  //   CreateSchedulerController,
  //   GetSchedulerController,
  //   ListSchedulersController,
  //   UpdateSchedulerController,
  //   DeleteSchedulerController,
  // ],
  controllers: [],
  providers: [
    CreateSchedulerUseCase,
    GetSchedulerUseCase,
    ListSchedulersUseCase,
    UpdateSchedulerUseCase,
    DeleteSchedulerUseCase,
  ],
  exports: [
    CreateSchedulerUseCase,
    GetSchedulerUseCase,
    ListSchedulersUseCase,
    UpdateSchedulerUseCase,
    DeleteSchedulerUseCase,
  ],
})
export class AccessSchedulersModule {}
