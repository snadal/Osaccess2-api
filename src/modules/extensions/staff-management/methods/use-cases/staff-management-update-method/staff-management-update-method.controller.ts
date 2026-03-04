import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementUpdateMethodDto } from './staff-management-update-method.dto';
import { StaffManagementUpdateMethodUseCase } from './staff-management-update-method.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementUpdateMethodController {
  constructor(
    private readonly staffManagementUpdateMethodUseCase: StaffManagementUpdateMethodUseCase,
  ) {}

  @Put('extensions/staff-management/methods/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management method by id',
  })
  async updateMethodById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementUpdateMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    dto.id = id;
    return await this.staffManagementUpdateMethodUseCase.execute(dto);
  }
}
