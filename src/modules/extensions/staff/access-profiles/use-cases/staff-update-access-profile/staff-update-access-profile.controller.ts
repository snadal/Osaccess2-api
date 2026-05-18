import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  UnprocessableEntityException,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { GetAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/get-access-profile/get-access-profile.use-case';
import { UpdateAccessProfileDto } from 'src/modules/core/access/access-profiles/use-cases/update-access-profile/update-access-profile.dto';
import { UpdateAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/update-access-profile/update-access-profile.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffUpdateAccessProfileDto } from './staff-update-access-profile.dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffUpdateAccessProfileController {
  constructor(
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
    private readonly updateAccessProfileUseCase: UpdateAccessProfileUseCase,
  ) {}

  @Put('extensions/staff/access-profiles/:id')
  @Version('1')
  @RequireRights('staff.accessProfiles.update')
  @ApiOperation({
    summary: 'Update staff management access-profile by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateStaffAccessProfileById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffUpdateAccessProfileDto,
  ): Promise<CommonSingleResponseDto<AccessProfile>> {
    const current = await this.getAccessProfileUseCase.execute({ id });

    if (current.data.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      throw new UnprocessableEntityException(
        'AccessProfile does not belong to Staff extension.',
      );
    }

    const merged: UpdateAccessProfileDto = { ...dto, id };
    const { extension: _extension, ...rest } = merged;
    return this.updateAccessProfileUseCase.execute(
      rest as UpdateAccessProfileDto,
    );
  }
}
