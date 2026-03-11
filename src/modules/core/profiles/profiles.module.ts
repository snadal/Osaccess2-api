import { forwardRef, Module } from '@nestjs/common';
import { BuildingsModule } from 'src/modules/core/buildings/buildings.module';
import { FloorsModule } from 'src/modules/core/floors/floors.module';
import { SpacesModule } from 'src/modules/core/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateProfileController } from './use-cases/create-profile/create-profile.controller';
import { CreateProfileUseCase } from './use-cases/create-profile/create-profile.use-case';
import { DeleteProfileController } from './use-cases/delete-profile/delete-profile.controller';
import { DeleteProfileUseCase } from './use-cases/delete-profile/delete-profile.use-case';
import { GetProfileController } from './use-cases/get-profile/get-profile.controller';
import { GetProfileUseCase } from './use-cases/get-profile/get-profile.use-case';
import { ListProfilesController } from './use-cases/list-profiles/list-profiles.controller';
import { ListProfilesUseCase } from './use-cases/list-profiles/list-profiles.use-case';
import { UpdateProfileController } from './use-cases/update-profile/update-profile.controller';
import { UpdateProfileUseCase } from './use-cases/update-profile/update-profile.use-case';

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
  controllers: [
    CreateProfileController,
    GetProfileController,
    ListProfilesController,
    UpdateProfileController,
    DeleteProfileController,
  ],
  providers: [
    CreateProfileUseCase,
    GetProfileUseCase,
    ListProfilesUseCase,
    UpdateProfileUseCase,
    DeleteProfileUseCase,
  ],
  exports: [
    CreateProfileUseCase,
    GetProfileUseCase,
    ListProfilesUseCase,
    UpdateProfileUseCase,
    DeleteProfileUseCase,
  ],
})
export class ProfilesModule {}
