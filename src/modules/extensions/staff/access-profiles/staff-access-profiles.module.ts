import { Module } from '@nestjs/common';
import { AccessProfilesModule } from 'src/modules/core/access/access-profiles/access-profiles.module';

import { StaffCreateAccessProfileController } from './use-cases/staff-create-access-profile/staff-create-access-profile.controller';
import { StaffDeleteAccessProfileController } from './use-cases/staff-delete-access-profile/staff-delete-access-profile.controller';
import { StaffGetAccessProfileController } from './use-cases/staff-get-access-profile/staff-get-access-profile.controller';
import { StaffListAccessProfilesController } from './use-cases/staff-list-access-profiles/staff-list-access-profiles.controller';
import { StaffListAccessProfilesUseCase } from './use-cases/staff-list-access-profiles/staff-list-access-profiles.use-case';
import { StaffUpdateAccessProfileController } from './use-cases/staff-update-access-profile/staff-update-access-profile.controller';

@Module({
  imports: [AccessProfilesModule],
  controllers: [
    StaffListAccessProfilesController,
    StaffCreateAccessProfileController,
    StaffGetAccessProfileController,
    StaffUpdateAccessProfileController,
    StaffDeleteAccessProfileController,
  ],
  providers: [StaffListAccessProfilesUseCase],
})
export class StaffAccessProfilesModule {}
