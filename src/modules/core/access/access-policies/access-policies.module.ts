import { forwardRef, Module } from '@nestjs/common';
import { AccessCredentialsModule } from 'src/modules/core/access/access-credentials/access-credentials.module';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';
// import { DeleteAccessPolicyController } from 'src/modules/core/access/access-policies/use-cases/delete-access-policy/delete-access-policy.controller';
import { DeleteAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/delete-access-policy/delete-access-policy.use-case';
// import { UpdateAccessPolicyController } from 'src/modules/core/access/access-policies/use-cases/update-access-policy/update-access-policy.controller';
import { UpdateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/update-access-policy/update-access-policy.use-case';
import { AccessProfilesModule } from 'src/modules/core/access/access-profiles/access-profiles.module';
import { BuildingsModule } from 'src/modules/core/facilities/infrastructure/buildings/buildings.module';
import { FloorsModule } from 'src/modules/core/facilities/infrastructure/floors/floors.module';
import { LockSlotsModule } from 'src/modules/core/facilities/infrastructure/lock-slots/lock-slots.module';
import { SpacesModule } from 'src/modules/core/facilities/infrastructure/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/facilities/infrastructure/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

// import { CreateAccessPolicyController } from './use-cases/create-access-policy/create-access-policy.controller';
import { CreateAccessPolicyUseCase } from './use-cases/create-access-policy/create-access-policy.use-case';
// import { GetAccessPolicyController } from './use-cases/get-access-policy/get-access-policy.controller';
import { GetAccessPolicyUseCase } from './use-cases/get-access-policy/get-access-policy.use-case';
// import { ListAccessPolicyController } from './use-cases/list-access-policy/list-access-policy.controller';
import { ListAccessPolicyUseCase } from './use-cases/list-access-policy/list-access-policy.use-case';
// import { ValidateAccessPolicyController } from './use-cases/validate-access-policy/validate-access-policy.controller';
import { ValidateAccessPolicyUseCase } from './use-cases/validate-access-policy/validate-access-policy.use-case';

@Module({
  imports: [
    RepositoryModule,
    AccessProfilesModule,
    forwardRef(() => UsersModule),
    BuildingsModule,
    FloorsModule,
    SpacesModule,
    SubSpacesModule,
    LockSlotsModule,
    forwardRef(() => AccessCredentialsModule),
    forwardRef(() => AccessKeysModule),
    ConsoleLoggerModule,
  ],
  // controllers: [
  //   CreateAccessPolicyController,
  //   GetAccessPolicyController,
  //   ListAccessPolicyController,
  //   DeleteAccessPolicyController,
  //   UpdateAccessPolicyController,
  //   ValidateAccessPolicyController,
  // ],
  controllers: [],
  providers: [
    CreateAccessPolicyUseCase,
    GetAccessPolicyUseCase,
    ListAccessPolicyUseCase,
    DeleteAccessPolicyUseCase,
    UpdateAccessPolicyUseCase,
    ValidateAccessPolicyUseCase,
  ],
  exports: [
    CreateAccessPolicyUseCase,
    GetAccessPolicyUseCase,
    ListAccessPolicyUseCase,
    DeleteAccessPolicyUseCase,
    UpdateAccessPolicyUseCase,
    ValidateAccessPolicyUseCase,
  ],
})
export class AccessPoliciesModule {}
