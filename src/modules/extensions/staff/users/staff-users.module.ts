import { Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { AccessProfilesModule } from 'src/modules/core/access/access-profiles/access-profiles.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { EmailTemplatesModule } from 'src/modules/core/notifications/email-templates/email-templates.module';
import { SettingsModule } from 'src/modules/core/organization/settings/settings.module';
import { SESModule } from 'src/modules/integrations/aws/ses/ses.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { EnsureStaffUserAccessPolicyService } from './shared/ensure-staff-user-access-policy.service';
import { StaffCreateUserController } from './use-cases/staff-create-user/staff-create-user.controller';
import { StaffCreateUserUseCase } from './use-cases/staff-create-user/staff-create-user.use-case';
import { StaffDeleteUserController } from './use-cases/staff-delete-user/staff-delete-user.controller';
import { StaffDeleteUserUseCase } from './use-cases/staff-delete-user/staff-delete-user.use-case';
import { StaffGenerateUserAccessCredentialsController } from './use-cases/staff-generate-user-access-credentials/staff-generate-user-access-credentials.controller';
import { StaffGenerateUserAccessCredentialsUseCase } from './use-cases/staff-generate-user-access-credentials/staff-generate-user-access-credentials.use-case';
import { StaffGetUserController } from './use-cases/staff-get-user/staff-get-user.controller';
import { StaffGetUserUseCase } from './use-cases/staff-get-user/staff-get-user.use-case';
import { StaffListUsersController } from './use-cases/staff-list-users/staff-list-users.controller';
import { StaffListUsersUseCase } from './use-cases/staff-list-users/staff-list-users.use-case';
import { StaffSendUserAccountCredentialsController } from './use-cases/staff-send-user-account-credentials/staff-send-user-account-credentials.controller';
import { StaffSendUserAccountCredentialsUseCase } from './use-cases/staff-send-user-account-credentials/staff-send-user-account-credentials.use-case';
import { StaffUpdateUserController } from './use-cases/staff-update-user/staff-update-user.controller';
import { StaffUpdateUserUseCase } from './use-cases/staff-update-user/staff-update-user.use-case';

@Module({
  imports: [
    UsersModule,
    AccessPoliciesModule,
    AccessCredentialsModule,
    AccessProfilesModule,
    ConsoleLoggerModule,
    EmailTemplatesModule,
    SettingsModule,
    RepositoryModule,
    SESModule,
  ],
  controllers: [
    StaffGenerateUserAccessCredentialsController,
    StaffGetUserController,
    StaffListUsersController,
    StaffCreateUserController,
    StaffUpdateUserController,
    StaffSendUserAccountCredentialsController,
    StaffDeleteUserController,
  ],
  providers: [
    EnsureStaffUserAccessPolicyService,
    StaffGenerateUserAccessCredentialsUseCase,
    StaffGetUserUseCase,
    StaffListUsersUseCase,
    StaffCreateUserUseCase,
    StaffUpdateUserUseCase,
    StaffSendUserAccountCredentialsUseCase,
    StaffDeleteUserUseCase,
  ],
  exports: [
    EnsureStaffUserAccessPolicyService,
    StaffGenerateUserAccessCredentialsUseCase,
    StaffGetUserUseCase,
    StaffListUsersUseCase,
    StaffCreateUserUseCase,
    StaffUpdateUserUseCase,
    StaffSendUserAccountCredentialsUseCase,
    StaffDeleteUserUseCase,
  ],
})
export class StaffUsersModule {}
