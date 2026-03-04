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
import { Sheduler } from 'src/modules/core/shedulers/entities/shedulers.entity';
import { GetShedulerUseCase } from 'src/modules/core/shedulers/use-cases/get-sheduler/get-sheduler.use-case';
import { UpdateShedulerDto } from 'src/modules/core/shedulers/use-cases/update-sheduler/update-sheduler.dto';
import { UpdateShedulerUseCase } from 'src/modules/core/shedulers/use-cases/update-sheduler/update-sheduler.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementUpdateShedulerController {
  constructor(
    private readonly getShedulerUseCase: GetShedulerUseCase,
    private readonly updateShedulerUseCase: UpdateShedulerUseCase,
  ) {}

  @Put('extensions/staff-management/shedulers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management sheduler by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateStaffManagementShedulerById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateShedulerDto,
  ): Promise<CommonSingleResponseDto<Sheduler>> {
    const current = await this.getShedulerUseCase.execute({ id });

    if (
      current.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Sheduler does not belong to Staff Management extension.',
      );
    }

    const dtoWithId = { ...(dto as any), id } as UpdateShedulerDto;
    return this.updateShedulerUseCase.execute(dtoWithId);
  }
}
