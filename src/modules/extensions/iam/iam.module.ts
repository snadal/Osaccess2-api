import { Module } from '@nestjs/common';

import { AuthExtensionModule } from './auth/auth.module';
import { SessionExtensionModule } from './session/session.module';

@Module({
  imports: [AuthExtensionModule, SessionExtensionModule],
  exports: [AuthExtensionModule, SessionExtensionModule],
})
export class IamExtensionModule {}
