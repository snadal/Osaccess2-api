import { Module } from '@nestjs/common';
import { CreateJobController } from 'src/modules/core/jobs/use-cases/create-job/create-job.controller';
import { CreateJobUseCase } from 'src/modules/core/jobs/use-cases/create-job/create-job.use-case';
import { DeleteJobController } from 'src/modules/core/jobs/use-cases/delete-job/delete-job.controller';
import { DeleteJobUseCase } from 'src/modules/core/jobs/use-cases/delete-job/delete-job.use-case';
import { GetJobController } from 'src/modules/core/jobs/use-cases/get-job/get-job.controller';
import { GetJobUseCase } from 'src/modules/core/jobs/use-cases/get-job/get-job.use-case';
import { ListJobsController } from 'src/modules/core/jobs/use-cases/list-jobs/list-jobs.controller';
import { ListJobsUseCase } from 'src/modules/core/jobs/use-cases/list-jobs/list-jobs.use-case';
import { UpdateJobController } from 'src/modules/core/jobs/use-cases/update-job/update-job.controller';
import { UpdateJobUseCase } from 'src/modules/core/jobs/use-cases/update-job/update-job.use-case';
import { KeysModule } from 'src/modules/core/keys/keys.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule, KeysModule],
  controllers: [
    CreateJobController,
    GetJobController,
    ListJobsController,
    UpdateJobController,
    DeleteJobController,
  ],
  providers: [
    CreateJobUseCase,
    GetJobUseCase,
    ListJobsUseCase,
    UpdateJobUseCase,
    DeleteJobUseCase,
  ],
  exports: [
    CreateJobUseCase,
    GetJobUseCase,
    ListJobsUseCase,
    UpdateJobUseCase,
    DeleteJobUseCase,
  ],
})
export class JobsModule {}
