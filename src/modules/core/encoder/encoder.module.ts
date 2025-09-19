import { Module } from '@nestjs/common';
import { RepositoryModule } from '../repository/repository.module';
import { LogModule } from '../log/log.module';

// Commands
import { PostEncoderController } from './commands/post-encoder/post-encoder.controller';
import { PostEncoderUseCase } from './commands/post-encoder/post-encoder.use-case';
import { PutEncoderController } from './commands/put-encoder/put-encoder.controller';
import { PutEncoderUseCase } from './commands/put-encoder/put-encoder.use-case';
import { DeleteEncoderController } from './commands/delete-encoder/delete-encoder.controller';
import { DeleteEncoderUseCase } from './commands/delete-encoder/delete-encoder.use-case';

// Queries
import { GetEncoderController } from './queries/get-encoder/get-encoder.controller';
import { GetEncoderUseCase } from './queries/get-encoder/get-encoder.use-case';
import { GetEncodersController } from './queries/get-encoders/get-encoders.controller';
import { GetEncodersUseCase } from './queries/get-encoders/get-encoders.use-case';

@Module({
  imports: [
    RepositoryModule,
    LogModule,
  ],
  controllers: [
    PostEncoderController,
    PutEncoderController,
    DeleteEncoderController,
    GetEncoderController,
    GetEncodersController,
  ],
  providers: [
    PostEncoderUseCase,
    PutEncoderUseCase,
    DeleteEncoderUseCase,
    GetEncoderUseCase,
    GetEncodersUseCase,
  ],
  exports: [
    PostEncoderUseCase,
    PutEncoderUseCase,
    DeleteEncoderUseCase,
    GetEncoderUseCase,
    GetEncodersUseCase,
  ],
})
export class EncoderModule {}
