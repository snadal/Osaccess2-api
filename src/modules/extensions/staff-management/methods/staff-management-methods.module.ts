import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';

import { StaffManagementCreateMethodController } from './use-cases/staff-management-create-method/staff-management-create-method.controller';
import { StaffManagementCreateMethodUseCase } from './use-cases/staff-management-create-method/staff-management-create-method.use-case';
import { StaffManagementDeleteMethodController } from './use-cases/staff-management-delete-method/staff-management-delete-method.controller';
import { StaffManagementDeleteMethodUseCase } from './use-cases/staff-management-delete-method/staff-management-delete-method.use-case';
import { StaffManagementGetMethodController } from './use-cases/staff-management-get-method/staff-management-get-method.controller';
import { StaffManagementGetMethodUseCase } from './use-cases/staff-management-get-method/staff-management-get-method.use-case';
import { StaffManagementListMethodsController } from './use-cases/staff-management-list-methods/staff-management-list-methods.controller';
import { StaffManagementListMethodsUseCase } from './use-cases/staff-management-list-methods/staff-management-list-methods.use-case';
import { StaffManagementUpdateMethodController } from './use-cases/staff-management-update-method/staff-management-update-method.controller';
import { StaffManagementUpdateMethodUseCase } from './use-cases/staff-management-update-method/staff-management-update-method.use-case';

@Module({
  imports: [CoreModule],
  controllers: [
    StaffManagementListMethodsController,
    StaffManagementGetMethodController,
    StaffManagementCreateMethodController,
    StaffManagementUpdateMethodController,
    StaffManagementDeleteMethodController,
  ],
  providers: [
    StaffManagementListMethodsUseCase,
    StaffManagementGetMethodUseCase,
    StaffManagementCreateMethodUseCase,
    StaffManagementUpdateMethodUseCase,
    StaffManagementDeleteMethodUseCase,
  ],
  exports: [
    StaffManagementListMethodsUseCase,
    StaffManagementGetMethodUseCase,
    StaffManagementCreateMethodUseCase,
    StaffManagementUpdateMethodUseCase,
    StaffManagementDeleteMethodUseCase,
  ],
})
export class StaffManagementMethodsModule {}
