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
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { GetAccessProfileDto } from 'src/modules/core/access/access-profiles/use-cases/get-access-profile/get-access-profile.dto';
import { GetAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/get-access-profile/get-access-profile.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGetAccessProfileController {
  constructor(
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
  ) {}

  @Get('extensions/staff-management/access-profiles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management access-profile by id',
  })
  async getStaffManagementAccessProfileById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<GetAccessProfileDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessProfile>> {
    const response = await this.getAccessProfileUseCase.execute({
      ...(query as any),
      id,
    });

    if (
      response.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'AccessProfile does not belong to Staff Management extension.',
      );
    }

    return response;
  }
}
