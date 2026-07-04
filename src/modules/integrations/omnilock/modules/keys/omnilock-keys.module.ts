import { Module } from '@nestjs/common';

import { OmnilockSharedModule } from '../../shared/omnilock-shared.module';
// import { OmnilockDeleteKeyController } from './use-cases/omnilock-delete-key/omnilock-delete-key.controller';
import { OmnilockDeleteKeyUseCase } from './use-cases/omnilock-delete-key/omnilock-delete-key.use-case';
// import { OmnilockGetKeyController } from './use-cases/omnilock-get-key/omnilock-get-key.controller';
import { OmnilockGetKeyUseCase } from './use-cases/omnilock-get-key/omnilock-get-key.use-case';
// OmnilockListKeysController disabled: upstream key/list returns user keys, not keys per lock.
// Re-enable when a lock-scoped Omnilock endpoint is available.
// import { OmnilockListKeysController } from './use-cases/omnilock-list-keys/omnilock-list-keys.controller';
import { OmnilockListKeysUseCase } from './use-cases/omnilock-list-keys/omnilock-list-keys.use-case';
// import { OmnilockSendKeyController } from './use-cases/omnilock-send-key/omnilock-send-key.controller';
import { OmnilockSendKeyUseCase } from './use-cases/omnilock-send-key/omnilock-send-key.use-case';

@Module({
  imports: [OmnilockSharedModule],
  controllers: [],
  providers: [
    OmnilockDeleteKeyUseCase,
    OmnilockGetKeyUseCase,
    OmnilockListKeysUseCase,
    OmnilockSendKeyUseCase,
  ],
  exports: [
    OmnilockDeleteKeyUseCase,
    OmnilockGetKeyUseCase,
    OmnilockListKeysUseCase,
    OmnilockSendKeyUseCase,
  ],
})
export class OmnilockKeysModule {}
