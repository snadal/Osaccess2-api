import { Module } from '@nestjs/common';

import { OmnilockSharedModule } from '../../shared/omnilock-shared.module';
import { OmnilockCreateUserController } from './use-cases/omnilock-create-user/omnilock-create-user.controller';
import { OmnilockCreateUserUseCase } from './use-cases/omnilock-create-user/omnilock-create-user.use-case';
import { OmnilockUserUidController } from './use-cases/omnilock-user-uid/omnilock-user-uid.controller';
import { OmnilockUserUidUseCase } from './use-cases/omnilock-user-uid/omnilock-user-uid.use-case';

@Module({
  imports: [OmnilockSharedModule],
  controllers: [OmnilockCreateUserController, OmnilockUserUidController],
  providers: [OmnilockCreateUserUseCase, OmnilockUserUidUseCase],
  exports: [OmnilockCreateUserUseCase, OmnilockUserUidUseCase],
})
export class OmnilockUsersModule {}
