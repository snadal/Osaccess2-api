import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Sheduler } from 'src/modules/core/shedulers/entities/shedulers.entity';
import { CreateShedulerDto } from 'src/modules/core/shedulers/use-cases/create-sheduler/create-sheduler.dto';
import { CreateShedulerUseCase } from 'src/modules/core/shedulers/use-cases/create-sheduler/create-sheduler.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreateShedulerController {
  constructor(private readonly createShedulerUseCase: CreateShedulerUseCase) {}

  @Post('extensions/staff-management/shedulers')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management sheduler',
  })
  @HttpCode(HttpStatus.CREATED)
  async createStaffManagementSheduler(
    @Body() dto: CreateShedulerDto,
  ): Promise<CommonSingleResponseDto<Sheduler>> {
    return this.createShedulerUseCase.execute({
      ...(dto as any),
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
    });
  }
}
