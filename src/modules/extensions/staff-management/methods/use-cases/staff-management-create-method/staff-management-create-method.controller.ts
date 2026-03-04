import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementCreateMethodDto } from './staff-management-create-method.dto';
import { StaffManagementCreateMethodUseCase } from './staff-management-create-method.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreateMethodController {
  constructor(
    private readonly staffManagementCreateMethodUseCase: StaffManagementCreateMethodUseCase,
  ) {}

  @Post('extensions/staff-management/methods')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management method',
  })
  async createMethod(
    @Body() dto: StaffManagementCreateMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    return await this.staffManagementCreateMethodUseCase.execute(dto);
  }
}
