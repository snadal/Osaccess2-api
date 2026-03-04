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
import { DeleteShedulerUseCase } from 'src/modules/core/shedulers/use-cases/delete-sheduler/delete-sheduler.use-case';
import { GetShedulerUseCase } from 'src/modules/core/shedulers/use-cases/get-sheduler/get-sheduler.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementDeleteShedulerController {
  constructor(
    private readonly getShedulerUseCase: GetShedulerUseCase,
    private readonly deleteShedulerUseCase: DeleteShedulerUseCase,
  ) {}

  @Delete('extensions/staff-management/shedulers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete staff management sheduler by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteStaffManagementShedulerById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const current = await this.getShedulerUseCase.execute({ id });

    if (
      current.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Sheduler does not belong to Staff Management extension.',
      );
    }

    return this.deleteShedulerUseCase.execute({ id });
  }
}
