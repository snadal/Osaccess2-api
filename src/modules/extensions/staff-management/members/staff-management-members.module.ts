import { Module } from '@nestjs/common';
import { MethodsModule } from 'src/modules/core/methods/methods.module';
import { PermissionsModule } from 'src/modules/core/permissions/permissions.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { StaffManagementCreateMemberController } from './use-cases/staff-management-create-member/staff-management-create-member.controller';
import { StaffManagementCreateMemberUseCase } from './use-cases/staff-management-create-member/staff-management-create-member.use-case';
import { StaffManagementDeleteMemberController } from './use-cases/staff-management-delete-member/staff-management-delete-member.controller';
import { StaffManagementDeleteMemberUseCase } from './use-cases/staff-management-delete-member/staff-management-delete-member.use-case';
import { StaffManagementGenerateMemberCredentialsController } from './use-cases/staff-management-generate-member-credentials/staff-management-generate-member-credentials.controller';
import { StaffManagementGenerateMemberCredentialsUseCase } from './use-cases/staff-management-generate-member-credentials/staff-management-generate-member-credentials.use-case';
import { StaffManagementGetMemberController } from './use-cases/staff-management-get-member/staff-management-get-member.controller';
import { StaffManagementGetMemberUseCase } from './use-cases/staff-management-get-member/staff-management-get-member.use-case';
import { StaffManagementListMembersController } from './use-cases/staff-management-list-members/staff-management-list-members.controller';
import { StaffManagementListMembersUseCase } from './use-cases/staff-management-list-members/staff-management-list-members.use-case';
import { StaffManagementUpdateMemberController } from './use-cases/staff-management-update-member/staff-management-update-member.controller';
import { StaffManagementUpdateMemberUseCase } from './use-cases/staff-management-update-member/staff-management-update-member.use-case';

@Module({
  imports: [UsersModule, PermissionsModule, MethodsModule, ConsoleLoggerModule],
  controllers: [
    StaffManagementGenerateMemberCredentialsController,
    StaffManagementGetMemberController,
    StaffManagementListMembersController,
    StaffManagementCreateMemberController,
    StaffManagementUpdateMemberController,
    StaffManagementDeleteMemberController,
  ],
  providers: [
    StaffManagementGenerateMemberCredentialsUseCase,
    StaffManagementGetMemberUseCase,
    StaffManagementListMembersUseCase,
    StaffManagementCreateMemberUseCase,
    StaffManagementUpdateMemberUseCase,
    StaffManagementDeleteMemberUseCase,
  ],
  exports: [
    StaffManagementGenerateMemberCredentialsUseCase,
    StaffManagementGetMemberUseCase,
    StaffManagementListMembersUseCase,
    StaffManagementCreateMemberUseCase,
    StaffManagementUpdateMemberUseCase,
    StaffManagementDeleteMemberUseCase,
  ],
})
export class StaffManagementMembersModule {}
