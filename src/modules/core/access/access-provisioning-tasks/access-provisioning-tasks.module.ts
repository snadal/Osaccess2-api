import { Module } from '@nestjs/common';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';
// import { CreateAccessProvisioningTaskController } from 'src/modules/core/access/access-provisioning-tasks/use-cases/create-access-provisioning-task/create-access-provisioning-task.controller';
import { CreateAccessProvisioningTaskUseCase } from 'src/modules/core/access/access-provisioning-tasks/use-cases/create-access-provisioning-task/create-access-provisioning-task.use-case';
// import { DeleteAccessProvisioningTaskController } from 'src/modules/core/access/access-provisioning-tasks/use-cases/delete-access-provisioning-task/delete-access-provisioning-task.controller';
import { DeleteAccessProvisioningTaskUseCase } from 'src/modules/core/access/access-provisioning-tasks/use-cases/delete-access-provisioning-task/delete-access-provisioning-task.use-case';
// import { GetAccessProvisioningTaskController } from 'src/modules/core/access/access-provisioning-tasks/use-cases/get-access-provisioning-task/get-access-provisioning-task.controller';
import { GetAccessProvisioningTaskUseCase } from 'src/modules/core/access/access-provisioning-tasks/use-cases/get-access-provisioning-task/get-access-provisioning-task.use-case';
// import { ListAccessProvisioningTasksController } from 'src/modules/core/access/access-provisioning-tasks/use-cases/list-access-provisioning-tasks/list-access-provisioning-tasks.controller';
import { ListAccessProvisioningTasksUseCase } from 'src/modules/core/access/access-provisioning-tasks/use-cases/list-access-provisioning-tasks/list-access-provisioning-tasks.use-case';
// import { UpdateAccessProvisioningTaskController } from 'src/modules/core/access/access-provisioning-tasks/use-cases/update-access-provisioning-task/update-access-provisioning-task.controller';
import { UpdateAccessProvisioningTaskUseCase } from 'src/modules/core/access/access-provisioning-tasks/use-cases/update-access-provisioning-task/update-access-provisioning-task.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule, AccessKeysModule],
  // controllers: [
  //   CreateAccessProvisioningTaskController,
  //   GetAccessProvisioningTaskController,
  //   ListAccessProvisioningTasksController,
  //   UpdateAccessProvisioningTaskController,
  //   DeleteAccessProvisioningTaskController,
  // ],
  controllers: [],
  providers: [
    CreateAccessProvisioningTaskUseCase,
    GetAccessProvisioningTaskUseCase,
    ListAccessProvisioningTasksUseCase,
    UpdateAccessProvisioningTaskUseCase,
    DeleteAccessProvisioningTaskUseCase,
  ],
  exports: [
    CreateAccessProvisioningTaskUseCase,
    GetAccessProvisioningTaskUseCase,
    ListAccessProvisioningTasksUseCase,
    UpdateAccessProvisioningTaskUseCase,
    DeleteAccessProvisioningTaskUseCase,
  ],
})
export class AccessProvisioningTasksModule {}
