import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { HttpLog } from './entities/http-log.entity';
import { CreateHttpLogController } from './use-cases/create-http-log/create-http-log.controller';
import { CreateHttpLogUseCase } from './use-cases/create-http-log/create-http-log.use-case';
import { GetHttpLogController } from './use-cases/get-http-log/get-http-log.controller';
import { GetHttpLogUseCase } from './use-cases/get-http-log/get-http-log.use-case';
import { ListHttpLogsController } from './use-cases/list-http-logs/list-http-logs.controller';
import { ListHttpLogsUseCase } from './use-cases/list-http-logs/list-http-logs.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([HttpLog]), ConsoleLoggerModule],
  controllers: [
    CreateHttpLogController,
    GetHttpLogController,
    ListHttpLogsController,
  ],
  providers: [CreateHttpLogUseCase, GetHttpLogUseCase, ListHttpLogsUseCase],
  exports: [CreateHttpLogUseCase, GetHttpLogUseCase, ListHttpLogsUseCase],
})
export class HttpLogsModule {}
