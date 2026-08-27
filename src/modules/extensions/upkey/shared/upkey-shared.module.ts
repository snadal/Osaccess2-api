import { Module } from '@nestjs/common';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';

import { AssembleUserActiveMobileKeysService } from './assemble-user-active-mobile-keys.service';

@Module({
  imports: [AccessKeysModule, RepositoryModule],
  providers: [AssembleUserActiveMobileKeysService],
  exports: [AssembleUserActiveMobileKeysService],
})
export class UpkeySharedModule {}
