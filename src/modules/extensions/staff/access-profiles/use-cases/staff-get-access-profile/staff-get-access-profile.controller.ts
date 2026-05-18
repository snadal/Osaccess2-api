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
import {
  ACCESS_PROFILE_ENTITY_FIELDS_ENUM,
  AccessProfile,
} from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { GetAccessProfileDto } from 'src/modules/core/access/access-profiles/use-cases/get-access-profile/get-access-profile.dto';
import { GetAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/get-access-profile/get-access-profile.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffGetAccessProfileController {
  constructor(
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
  ) {}

  @Get('extensions/staff/access-profiles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management access-profile by id',
  })
  async getStaffAccessProfileById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: GetAccessProfileDto,
  ): Promise<CommonSingleResponseDto<AccessProfile>> {
    const fields =
      query.fields?.length > 0
        ? [
            ...new Set([
              ...query.fields,
              ACCESS_PROFILE_ENTITY_FIELDS_ENUM.EXTENSION,
            ]),
          ]
        : query.fields;

    const response = await this.getAccessProfileUseCase.execute({
      ...query,
      id,
      fields,
    });

    if (response.data.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      throw new UnprocessableEntityException(
        'AccessProfile does not belong to Staff extension.',
      );
    }

    return response;
  }
}
