import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
import { CreateProfileDto } from 'src/modules/core/profiles/use-cases/create-profile/create-profile.dto';
import { CreateProfileUseCase } from 'src/modules/core/profiles/use-cases/create-profile/create-profile.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementCreateProfileDto } from './staff-management-create-profile.dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreateProfileController {
  constructor(private readonly createProfileUseCase: CreateProfileUseCase) {}

  @Post('extensions/staff-management/profiles')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management profile',
  })
  @HttpCode(HttpStatus.CREATED)
  async createStaffManagementProfile(
    @Body() dto: StaffManagementCreateProfileDto,
  ): Promise<CommonSingleResponseDto<Profile>> {
    return this.createProfileUseCase.execute({
      ...(dto as any),
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
    } as CreateProfileDto);
  }
}
