import { Module } from '@nestjs/common';
import { RepositoryModule } from '../repository/repository.module';
import { LogModule } from '../log/log.module';

// Commands
import { PostEncoderController } from './commands/post-encoder/post-encoder.controller';
import { PostEncoderUseCase } from './commands/post-encoder/post-encoder.use-case';

import { DeleteEncoderController } from './commands/delete-encoder/delete-encoder.controller';
import { DeleteEncoderUseCase } from './commands/delete-encoder/delete-encoder.use-case';

import { PutEncoderUseCase } from './commands/put-encoder/put-encoder.use-case';
import { PutEncoderController } from './commands/put-encoder/put-encoder.controller';
// Queries
import { GetEncoderController } from './queries/get-encoder/get-encoder.controller';
import { GetEncoderUseCase } from './queries/get-encoder/get-encoder.use-case';

import { GetEncoderListUseCase } from './queries/get-encoders-list/get-encoders-list.use-case';
import { GetEncoderListController } from './queries/get-encoders-list/get-encoders-list.controller';

@Module({
  imports: [RepositoryModule, LogModule],
  controllers: [
    PostEncoderController,
    PutEncoderController,
    DeleteEncoderController,
    GetEncoderController,
    GetEncoderListController,
  ],
  providers: [
    PostEncoderUseCase,
    PutEncoderUseCase,
    DeleteEncoderUseCase,
    GetEncoderUseCase,
    GetEncoderListUseCase,
  ],
  exports: [
    PostEncoderUseCase,
    PutEncoderUseCase,
    DeleteEncoderUseCase,
    GetEncoderUseCase,
    GetEncoderListUseCase,
  ],
})
export class EncoderModule {}
