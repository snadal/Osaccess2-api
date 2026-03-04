import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementCreateKeyDto } from './staff-management-create-key.dto';
import { StaffManagementCreateKeyUseCase } from './staff-management-create-key.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreateKeyController {
  constructor(
    private readonly staffManagementCreateKeyUseCase: StaffManagementCreateKeyUseCase,
  ) {}

  @Post('extensions/staff-management/keys')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management key',
  })
  async createKey(
    @Body() dto: StaffManagementCreateKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    return await this.staffManagementCreateKeyUseCase.execute(dto);
  }
}
