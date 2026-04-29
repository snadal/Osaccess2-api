import { Module } from '@nestjs/common';

import { OmnilockSharedModule } from '../../shared/omnilock-shared.module';
// import { OmnilockDeleteKeyController } from './use-cases/omnilock-delete-key/omnilock-delete-key.controller';
import { OmnilockDeleteKeyUseCase } from './use-cases/omnilock-delete-key/omnilock-delete-key.use-case';
// import { OmnilockGetKeyController } from './use-cases/omnilock-get-key/omnilock-get-key.controller';
import { OmnilockGetKeyUseCase } from './use-cases/omnilock-get-key/omnilock-get-key.use-case';
// import { OmnilockSendKeyController } from './use-cases/omnilock-send-key/omnilock-send-key.controller';
import { OmnilockSendKeyUseCase } from './use-cases/omnilock-send-key/omnilock-send-key.use-case';

@Module({
  imports: [OmnilockSharedModule],
  // controllers: [
  //   OmnilockDeleteKeyController,
  //   OmnilockGetKeyController,
  //   OmnilockSendKeyController,
  // ],
  controllers: [],
  providers: [
    OmnilockDeleteKeyUseCase,
    OmnilockGetKeyUseCase,
    OmnilockSendKeyUseCase,
  ],
  exports: [
    OmnilockDeleteKeyUseCase,
    OmnilockGetKeyUseCase,
    OmnilockSendKeyUseCase,
  ],
})
export class OmnilockKeysModule {}
