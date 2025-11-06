import { Module } from '@nestjs/common';
import { DeleteEncoderController } from 'src/modules/core/encoder/commands/delete-encoder/delete-encoder.controller';
import { DeleteEncoderUseCase } from 'src/modules/core/encoder/commands/delete-encoder/delete-encoder.use-case';
import { PostEncoderController } from 'src/modules/core/encoder/commands/post-encoder/post-encoder.controller';
import { PostEncoderUseCase } from 'src/modules/core/encoder/commands/post-encoder/post-encoder.use-case';
import { PutEncoderController } from 'src/modules/core/encoder/commands/put-encoder/put-encoder.controller';
import { PutEncoderUseCase } from 'src/modules/core/encoder/commands/put-encoder/put-encoder.use-case';
import { GetEncoderController } from 'src/modules/core/encoder/queries/get-encoder/get-encoder.controller';
import { GetEncoderUseCase } from 'src/modules/core/encoder/queries/get-encoder/get-encoder.use-case';
import { GetEncoderListController } from 'src/modules/core/encoder/queries/get-encoders-list/get-encoders-list.controller';
import { GetEncoderListUseCase } from 'src/modules/core/encoder/queries/get-encoders-list/get-encoders-list.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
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
