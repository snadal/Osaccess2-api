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
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
import { GetProfileUseCase } from 'src/modules/core/profiles/use-cases/get-profile/get-profile.use-case';
import { UpdateProfileDto } from 'src/modules/core/profiles/use-cases/update-profile/update-profile.dto';
import { UpdateProfileUseCase } from 'src/modules/core/profiles/use-cases/update-profile/update-profile.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementUpdateProfileDto } from './staff-management-update-profile.dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementUpdateProfileController {
  constructor(
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly updateProfileUseCase: UpdateProfileUseCase,
  ) {}

  @Put('extensions/staff-management/profiles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management profile by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateStaffManagementProfileById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementUpdateProfileDto,
  ): Promise<CommonSingleResponseDto<Profile>> {
    const current = await this.getProfileUseCase.execute({ id });

    if (
      current.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Profile does not belong to Staff Management extension.',
      );
    }

    const dtoWithId = { ...(dto as any), id } as UpdateProfileDto;
    const { extension, ...rest } = dtoWithId as any;

    return this.updateProfileUseCase.execute(rest as UpdateProfileDto);
  }
}
