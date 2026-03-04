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
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { DeleteProfileUseCase } from 'src/modules/core/profiles/use-cases/delete-profile/delete-profile.use-case';
import { GetProfileUseCase } from 'src/modules/core/profiles/use-cases/get-profile/get-profile.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementDeleteProfileController {
  constructor(
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly deleteProfileUseCase: DeleteProfileUseCase,
  ) {}

  @Delete('extensions/staff-management/profiles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete staff management profile by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteStaffManagementProfileById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const current = await this.getProfileUseCase.execute({ id });

    if (
      current.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Profile does not belong to Staff Management extension.',
      );
    }

    return this.deleteProfileUseCase.execute({ id });
  }
}
