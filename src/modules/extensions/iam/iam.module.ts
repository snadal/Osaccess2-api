import { Module } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { SessionModule } from './session/session.module';

@Module({
  imports: [AuthModule, SessionModule],
  exports: [AuthModule, SessionModule],
})
export class IamModule {}
