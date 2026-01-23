import { forwardRef, Module } from '@nestjs/common';
import { ExtensionSettingsModule } from 'src/modules/core/extension-settings/extension-settings.module';
import { FloorsModule } from 'src/modules/core/floors/floors.module';
import { KeysModule } from 'src/modules/core/keys/keys.module';
import { LockSlotsModule } from 'src/modules/core/lock-slots/lock-slots.module';
import { PermissionsModule } from 'src/modules/core/permissions/permissions.module';
import { SpacesModule } from 'src/modules/core/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { ZonesModule } from 'src/modules/core/zones/zones.module';
import { CardOSAccessModule } from 'src/modules/integrations/cardosaccess/cardosaccess.module';
import { OmnilockPasswordModule } from 'src/modules/integrations/omnilock/password/omnilock-password.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateIcCardController } from './models/ic-card/create-ic-card/create-ic-card.controller';
import { CreateIcCardUseCase } from './models/ic-card/create-ic-card/create-ic-card.use-case';
import { CreatePasscodeController } from './models/passcode/create-passcode.controller';
import { CreatePasscodeUseCase } from './models/passcode/create-passcode.use-case';
import { CreateEkeyController } from './models/ekeys/create-ekey/create-ekey.controller';
import { CreateEkeyUseCase } from './models/ekeys/create-ekey/create-ekey.use-case';
import { CreateMethodController } from './use-cases/create-method/create-method.controller';
import { CreateMethodUseCase } from './use-cases/create-method/create-method.use-case';
import { DeleteMethodController } from './use-cases/delete-method/delete-method.controller';
import { DeleteMethodUseCase } from './use-cases/delete-method/delete-method.use-case';
import { GetMethodController } from './use-cases/get-method/get-method.controller';
import { GetMethodUseCase } from './use-cases/get-method/get-method.use-case';
import { ListMethodsController } from './use-cases/list-methods/list-methods.controller';
import { ListMethodsUseCase } from './use-cases/list-methods/list-methods.use-case';
import { UpdateMethodController } from './use-cases/update-method/update-method.controller';
import { UpdateMethodUseCase } from './use-cases/update-method/update-method.use-case';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';

@Module({
  imports: [
    RepositoryModule,
    UsersModule,
    FloorsModule,
    ZonesModule,
    SpacesModule,
    SubSpacesModule,
    LockSlotsModule,
    PermissionsModule,
    forwardRef(() => KeysModule),
    CardOSAccessModule,
    OmnilockPasswordModule,
    ConsoleLoggerModule,
    ExtensionSettingsModule,
    OmnilockModule,
  ],
  controllers: [
    CreateMethodController,
    GetMethodController,
    ListMethodsController,
    UpdateMethodController,
    DeleteMethodController,
    CreateIcCardController,
    CreatePasscodeController,
    CreateEkeyController,
    CreateEkeyController,
  ],
  providers: [
    CreateMethodUseCase,
    GetMethodUseCase,
    ListMethodsUseCase,
    UpdateMethodUseCase,
    DeleteMethodUseCase,
    CreateIcCardUseCase,
    CreatePasscodeUseCase,
    CreateEkeyUseCase,
  ],
  exports: [
    CreateMethodUseCase,
    GetMethodUseCase,
    ListMethodsUseCase,
    UpdateMethodUseCase,
    DeleteMethodUseCase,
    CreateIcCardUseCase,
    CreatePasscodeUseCase,
  ],
})
export class MethodsModule {}
