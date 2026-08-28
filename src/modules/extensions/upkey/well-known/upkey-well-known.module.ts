import { Module } from '@nestjs/common';

import { UpkeyGetAndroidAssetLinksController } from './upkey-get-android-asset-links.controller';

@Module({
  controllers: [UpkeyGetAndroidAssetLinksController],
})
export class UpkeyWellKnownModule {}
