import { Module } from '@nestjs/common';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { UpkeySharedModule } from 'src/modules/extensions/upkey/shared/upkey-shared.module';

import { UpkeyGetStaffUserMeController } from './use-cases/upkey-get-staff-user-me/upkey-get-staff-user-me.controller';
import { UpkeyGetStaffUserMeUseCase } from './use-cases/upkey-get-staff-user-me/upkey-get-staff-user-me.use-case';

@Module({
  imports: [UsersModule, AccessPoliciesModule, UpkeySharedModule],
  controllers: [UpkeyGetStaffUserMeController],
  providers: [UpkeyGetStaffUserMeUseCase],
  exports: [UpkeyGetStaffUserMeUseCase],
})
export class UpkeyStaffUsersModule {}
