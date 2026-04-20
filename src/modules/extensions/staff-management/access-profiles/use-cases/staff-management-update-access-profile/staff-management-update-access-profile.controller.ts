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
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementUpdateAccessProfileDto } from './staff-management-update-access-profile.dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementUpdateAccessProfileController {
  constructor(
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
    private readonly updateAccessProfileUseCase: UpdateAccessProfileUseCase,
  ) {}

  @Put('extensions/staff-management/access-profiles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management access-profile by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateStaffManagementAccessProfileById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementUpdateAccessProfileDto,
  ): Promise<CommonSingleResponseDto<AccessProfile>> {
    const current = await this.getAccessProfileUseCase.execute({ id });

    if (
      current.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'AccessProfile does not belong to Staff Management extension.',
      );
    }

    const dtoWithId = { ...(dto as any), id } as UpdateAccessProfileDto;
    const { extension, ...rest } = dtoWithId as any;

    return this.updateAccessProfileUseCase.execute(
      rest as UpdateAccessProfileDto,
    );
  }
}
