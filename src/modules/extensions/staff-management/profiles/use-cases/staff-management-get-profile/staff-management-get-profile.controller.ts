import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UnprocessableEntityException,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
import { GetProfileDto } from 'src/modules/core/profiles/use-cases/get-profile/get-profile.dto';
import { GetProfileUseCase } from 'src/modules/core/profiles/use-cases/get-profile/get-profile.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGetProfileController {
  constructor(private readonly getProfileUseCase: GetProfileUseCase) {}

  @Get('extensions/staff-management/profiles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management profile by id',
  })
  async getStaffManagementProfileById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<GetProfileDto, 'id'>,
  ): Promise<CommonSingleResponseDto<Profile>> {
    const response = await this.getProfileUseCase.execute({
      ...(query as any),
      id,
    });

    if (
      response.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Profile does not belong to Staff Management extension.',
      );
    }

    return response;
  }
}
