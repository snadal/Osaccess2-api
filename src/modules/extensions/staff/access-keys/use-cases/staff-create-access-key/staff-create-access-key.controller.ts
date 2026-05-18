import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffCreateAccessKeyDto } from './staff-create-access-key.dto';
import { StaffCreateAccessKeyUseCase } from './staff-create-access-key.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffCreateAccessKeyController {
  constructor(
    private readonly staffCreateAccessKeyUseCase: StaffCreateAccessKeyUseCase,
  ) {}

  @Post('extensions/staff/access-keys')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create staff access-key',
  })
  async createAccessKey(
    @Body() dto: StaffCreateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    return await this.staffCreateAccessKeyUseCase.execute(dto);
  }
}
