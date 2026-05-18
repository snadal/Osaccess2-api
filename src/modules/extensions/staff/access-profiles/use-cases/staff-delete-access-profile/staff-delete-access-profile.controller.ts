import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  UnprocessableEntityException,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { DeleteAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/delete-access-profile/delete-access-profile.use-case';
import { GetAccessProfileUseCase } from 'src/modules/core/access/access-profiles/use-cases/get-access-profile/get-access-profile.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffDeleteAccessProfileController {
  constructor(
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
    private readonly deleteAccessProfileUseCase: DeleteAccessProfileUseCase,
  ) {}

  @Delete('extensions/staff/access-profiles/:id')
  @Version('1')
  @RequireRights('staff.accessProfiles.delete')
  @ApiOperation({
    summary: 'Delete staff management access-profile by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteStaffAccessProfileById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const current = await this.getAccessProfileUseCase.execute({ id });

    if (current.data.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      throw new UnprocessableEntityException(
        'AccessProfile does not belong to Staff extension.',
      );
    }

    return this.deleteAccessProfileUseCase.execute({ id });
  }
}
