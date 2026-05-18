import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffCreateAccessPolicyDto } from './staff-create-access-policy.dto';
import { StaffCreateAccessPolicyUseCase } from './staff-create-access-policy.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffCreateAccessPolicyController {
  constructor(
    private readonly staffCreateAccessPolicyUseCase: StaffCreateAccessPolicyUseCase,
  ) {}

  @Post('extensions/staff/access-policies')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create staff management access-policy',
  })
  @HttpCode(HttpStatus.CREATED)
  async createAccessPolicy(
    @Body() dto: StaffCreateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return this.staffCreateAccessPolicyUseCase.execute(dto);
  }
}
