import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { OmnilockManagerModule } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/omnilock-manager.module';
import { DeleteOmnilockPasswordController } from 'src/modules/integrations/omnilock/password/commands/delete-omnilock-password/delete-omnilock-password.controller';
import { DeleteOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/commands/delete-omnilock-password/delete-omnilock-password.use-case';
import { PostOmnilockPasswordController } from 'src/modules/integrations/omnilock/password/commands/post-omnilock-password/post-omnilock-password.controller';
import { PostOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/commands/post-omnilock-password/post-omnilock-password.use-case';
import { PutOmnilockPasswordController } from 'src/modules/integrations/omnilock/password/commands/put-omnilock-password/put-omnilock-password.controller';
import { PutOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/commands/put-omnilock-password/put-omnilock-password.use-case';
import { GetOmnilockPasswordController } from 'src/modules/integrations/omnilock/password/queries/get-omnilock-password/get-omnilock-password.controller';
import { GetOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/queries/get-omnilock-password/get-omnilock-password.use-case';

@Module({
  imports: [LogModule, OmnilockManagerModule],
  controllers: [
    PostOmnilockPasswordController,
    GetOmnilockPasswordController,
    PutOmnilockPasswordController,
    DeleteOmnilockPasswordController,
  ],
  providers: [
    PostOmnilockPasswordUseCase,
    GetOmnilockPasswordUseCase,
    PutOmnilockPasswordUseCase,
    DeleteOmnilockPasswordUseCase,
  ],
  exports: [
    PostOmnilockPasswordUseCase,
    GetOmnilockPasswordUseCase,
    PutOmnilockPasswordUseCase,
    DeleteOmnilockPasswordUseCase,
  ],
})
export class OmnilockPasswordModule {}
