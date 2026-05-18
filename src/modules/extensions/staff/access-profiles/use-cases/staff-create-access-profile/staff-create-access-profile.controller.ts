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
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffCreateAccessProfileDto } from './staff-create-access-profile.dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffCreateAccessProfileController {
  constructor(
    private readonly createAccessProfileUseCase: CreateAccessProfileUseCase,
  ) {}

  @Post('extensions/staff/access-profiles')
  @Version('1')
  @RequireRights('staff.accessProfiles.create')
  @ApiOperation({
    summary: 'Create staff management access-profile',
  })
  @HttpCode(HttpStatus.CREATED)
  async createStaffAccessProfile(
    @Body() dto: StaffCreateAccessProfileDto,
  ): Promise<CommonSingleResponseDto<AccessProfile>> {
    return this.createAccessProfileUseCase.execute({
      ...(dto as any),
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
    } as CreateAccessProfileDto);
  }
}
