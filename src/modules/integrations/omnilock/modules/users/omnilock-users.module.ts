import { Module } from '@nestjs/common';

import { OmnilockSharedModule } from '../../shared/omnilock-shared.module';
import { OmnilockCreateUserController } from './use-cases/omnilock-create-user/omnilock-create-user.controller';
import { OmnilockCreateUserUseCase } from './use-cases/omnilock-create-user/omnilock-create-user.use-case';

@Module({
  imports: [OmnilockSharedModule],
  controllers: [OmnilockCreateUserController],
  providers: [OmnilockCreateUserUseCase],
  exports: [OmnilockCreateUserUseCase],
})
export class OmnilockUsersModule {}
