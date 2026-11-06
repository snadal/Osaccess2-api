import { Module } from '@nestjs/common';
import { UsersModule } from 'src/modules/core/iam/users/users.module';

import { UpkeyGetUserMePasswordController } from './use-cases/upkey-get-user-me-password/upkey-get-user-me-password.controller';
import { UpkeyGetUserMePasswordUseCase } from './use-cases/upkey-get-user-me-password/upkey-get-user-me-password.use-case';

@Module({
  imports: [UsersModule],
  controllers: [UpkeyGetUserMePasswordController],
  providers: [UpkeyGetUserMePasswordUseCase],
  exports: [UpkeyGetUserMePasswordUseCase],
})
export class UpkeyUsersModule {}
