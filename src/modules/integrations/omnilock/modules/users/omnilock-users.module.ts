import { Module } from '@nestjs/common';

import { OmnilockSharedModule } from '../../shared/omnilock-shared.module';
// import { OmnilockCreateUserController } from './use-cases/omnilock-create-user/omnilock-create-user.controller';
import { OmnilockCreateUserUseCase } from './use-cases/omnilock-create-user/omnilock-create-user.use-case';
// import { OmnilockDeleteUserController } from './use-cases/omnilock-delete-user/omnilock-delete-user.controller';
import { OmnilockDeleteUserUseCase } from './use-cases/omnilock-delete-user/omnilock-delete-user.use-case';
// import { OmnilockUserUidController } from './use-cases/omnilock-user-uid/omnilock-user-uid.controller';
import { OmnilockUserUidUseCase } from './use-cases/omnilock-user-uid/omnilock-user-uid.use-case';

@Module({
  imports: [OmnilockSharedModule],
  // controllers: [
  //   OmnilockCreateUserController,
  //   OmnilockDeleteUserController,
  //   OmnilockUserUidController,
  // ],
  controllers: [],
  providers: [
    OmnilockCreateUserUseCase,
    OmnilockDeleteUserUseCase,
    OmnilockUserUidUseCase,
  ],
  exports: [
    OmnilockCreateUserUseCase,
    OmnilockDeleteUserUseCase,
    OmnilockUserUidUseCase,
  ],
})
export class OmnilockUsersModule {}
