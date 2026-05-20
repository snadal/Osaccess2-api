import { Module } from '@nestjs/common';

import { UpkeyOmnilockModule } from './omnilock/upkey-omnilock.module';

@Module({
  imports: [UpkeyOmnilockModule],
  exports: [UpkeyOmnilockModule],
})
export class UpkeyExtensionModule {}
