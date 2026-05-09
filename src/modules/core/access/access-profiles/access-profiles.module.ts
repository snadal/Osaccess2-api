import { forwardRef, Module } from '@nestjs/common';
import { BuildingsModule } from 'src/modules/core/facilities/infrastructure/buildings/buildings.module';
import { FloorsModule } from 'src/modules/core/facilities/infrastructure/floors/floors.module';
import { SpacesModule } from 'src/modules/core/facilities/infrastructure/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/facilities/infrastructure/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

// import { CreateAccessProfileController } from './use-cases/create-access-profile/create-access-profile.controller';
import { CreateAccessProfileUseCase } from './use-cases/create-access-profile/create-access-profile.use-case';
// import { DeleteAccessProfileController } from './use-cases/delete-access-profile/delete-access-profile.controller';
import { DeleteAccessProfileUseCase } from './use-cases/delete-access-profile/delete-access-profile.use-case';
// import { GetAccessProfileController } from './use-cases/get-access-profile/get-access-profile.controller';
import { GetAccessProfileUseCase } from './use-cases/get-access-profile/get-access-profile.use-case';
// import { ListAccessProfilesController } from './use-cases/list-access-profiles/list-access-profiles.controller';
import { ListAccessProfilesUseCase } from './use-cases/list-access-profiles/list-access-profiles.use-case';
// import { UpdateAccessProfileController } from './use-cases/update-access-profile/update-access-profile.controller';
import { UpdateAccessProfileUseCase } from './use-cases/update-access-profile/update-access-profile.use-case';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    forwardRef(() => BuildingsModule),
    forwardRef(() => FloorsModule),
    forwardRef(() => SpacesModule),
    forwardRef(() => SubSpacesModule),
    forwardRef(() => UsersModule),
  ],
  // controllers: [
  //   CreateAccessProfileController,
  //   GetAccessProfileController,
  //   ListAccessProfilesController,
  //   UpdateAccessProfileController,
  //   DeleteAccessProfileController,
  // ],
  controllers: [],
  providers: [
    CreateAccessProfileUseCase,
    GetAccessProfileUseCase,
    ListAccessProfilesUseCase,
    UpdateAccessProfileUseCase,
    DeleteAccessProfileUseCase,
  ],
  exports: [
    CreateAccessProfileUseCase,
    GetAccessProfileUseCase,
    ListAccessProfilesUseCase,
    UpdateAccessProfileUseCase,
    DeleteAccessProfileUseCase,
  ],
})
export class AccessProfilesModule {}
