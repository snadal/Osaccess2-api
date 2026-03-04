import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';

import { HotelManagementCreateMethodController } from './use-cases/hotel-management-create-method/hotel-management-create-method.controller';
import { HotelManagementCreateMethodUseCase } from './use-cases/hotel-management-create-method/hotel-management-create-method.use-case';
import { HotelManagementDeleteMethodController } from './use-cases/hotel-management-delete-method/hotel-management-delete-method.controller';
import { HotelManagementDeleteMethodUseCase } from './use-cases/hotel-management-delete-method/hotel-management-delete-method.use-case';
import { HotelManagementGetMethodController } from './use-cases/hotel-management-get-method/hotel-management-get-method.controller';
import { HotelManagementGetMethodUseCase } from './use-cases/hotel-management-get-method/hotel-management-get-method.use-case';
import { HotelManagementListMethodsController } from './use-cases/hotel-management-list-methods/hotel-management-list-methods.controller';
import { HotelManagementListMethodsUseCase } from './use-cases/hotel-management-list-methods/hotel-management-list-methods.use-case';
import { HotelManagementUpdateMethodController } from './use-cases/hotel-management-update-method/hotel-management-update-method.controller';
import { HotelManagementUpdateMethodUseCase } from './use-cases/hotel-management-update-method/hotel-management-update-method.use-case';

@Module({
  imports: [CoreModule],
  controllers: [
    HotelManagementListMethodsController,
    HotelManagementGetMethodController,
    HotelManagementCreateMethodController,
    HotelManagementUpdateMethodController,
    HotelManagementDeleteMethodController,
  ],
  providers: [
    HotelManagementListMethodsUseCase,
    HotelManagementGetMethodUseCase,
    HotelManagementCreateMethodUseCase,
    HotelManagementUpdateMethodUseCase,
    HotelManagementDeleteMethodUseCase,
  ],
  exports: [
    HotelManagementListMethodsUseCase,
    HotelManagementGetMethodUseCase,
    HotelManagementCreateMethodUseCase,
    HotelManagementUpdateMethodUseCase,
    HotelManagementDeleteMethodUseCase,
  ],
})
export class HotelManagementMethodsModule {}
