import { forwardRef, Module } from '@nestjs/common';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

// import { CreateAccessSchedulerController } from './use-cases/create-access-scheduler/create-access-scheduler.controller';
import { CreateAccessSchedulerUseCase } from './use-cases/create-access-scheduler/create-access-scheduler.use-case';
// import { DeleteAccessSchedulerController } from './use-cases/delete-access-scheduler/delete-access-scheduler.controller';
import { DeleteAccessSchedulerUseCase } from './use-cases/delete-access-scheduler/delete-access-scheduler.use-case';
// import { GetAccessSchedulerController } from './use-cases/get-access-scheduler/get-access-scheduler.controller';
import { GetAccessSchedulerUseCase } from './use-cases/get-access-scheduler/get-access-scheduler.use-case';
// import { ListAccessSchedulersController } from './use-cases/list-access-schedulers/list-access-schedulers.controller';
import { ListAccessSchedulersUseCase } from './use-cases/list-access-schedulers/list-access-schedulers.use-case';
// import { UpdateAccessSchedulerController } from './use-cases/update-access-scheduler/update-access-scheduler.controller';
import { UpdateAccessSchedulerUseCase } from './use-cases/update-access-scheduler/update-access-scheduler.use-case';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    forwardRef(() => UsersModule),
  ],
  // controllers: [
  //   CreateAccessSchedulerController,
  //   GetAccessSchedulerController,
  //   ListAccessSchedulersController,
  //   UpdateAccessSchedulerController,
  //   DeleteAccessSchedulerController,
  // ],
  controllers: [],
  providers: [
    CreateAccessSchedulerUseCase,
    GetAccessSchedulerUseCase,
    ListAccessSchedulersUseCase,
    UpdateAccessSchedulerUseCase,
    DeleteAccessSchedulerUseCase,
  ],
  exports: [
    CreateAccessSchedulerUseCase,
    GetAccessSchedulerUseCase,
    ListAccessSchedulersUseCase,
    UpdateAccessSchedulerUseCase,
    DeleteAccessSchedulerUseCase,
  ],
})
export class AccessSchedulersModule {}
