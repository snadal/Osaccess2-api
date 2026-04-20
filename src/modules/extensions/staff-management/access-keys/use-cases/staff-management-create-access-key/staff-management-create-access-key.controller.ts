import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementCreateAccessKeyDto } from './staff-management-create-access-key.dto';
import { StaffManagementCreateAccessKeyUseCase } from './staff-management-create-access-key.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreateAccessKeyController {
  constructor(
    private readonly staffManagementCreateAccessKeyUseCase: StaffManagementCreateAccessKeyUseCase,
  ) {}

  @Post('extensions/staff-management/access-keys')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management access-key',
  })
  async createAccessKey(
    @Body() dto: StaffManagementCreateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    return await this.staffManagementCreateAccessKeyUseCase.execute(dto);
  }
}
