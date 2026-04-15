import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { CreateAccessProfileDto } from 'src/modules/core/access/access-profiles/use-cases/create-access-profile/create-access-profile.dto';
import { CreateAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/create-access-profile/create-access-profile.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementCreateAccessProfileDto } from './staff-management-create-access-profile.dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreateAccessProfileController {
  constructor(
    private readonly createAccessProfileUseCase: CreateAccessProfileUseCase,
  ) {}

  @Post('extensions/staff-management/access-profiles')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management access-profile',
  })
  @HttpCode(HttpStatus.CREATED)
  async createStaffManagementAccessProfile(
    @Body() dto: StaffManagementCreateAccessProfileDto,
  ): Promise<CommonSingleResponseDto<AccessProfile>> {
    return this.createAccessProfileUseCase.execute({
      ...(dto as any),
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
    } as CreateAccessProfileDto);
  }
}
