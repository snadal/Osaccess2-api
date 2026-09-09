import { Module } from '@nestjs/common';
import { SettingsModule } from 'src/modules/core/organization/settings/settings.module';

import { UpkeyGetAndroidAssetLinksController } from './upkey-get-android-asset-links.controller';
import { UpkeyHotelGuestLinkRedirectController } from './upkey-hotel-guest-link-redirect.controller';

@Module({
  imports: [SettingsModule],
  controllers: [
    UpkeyGetAndroidAssetLinksController,
    UpkeyHotelGuestLinkRedirectController,
  ],
})
export class UpkeyWellKnownModule {}
