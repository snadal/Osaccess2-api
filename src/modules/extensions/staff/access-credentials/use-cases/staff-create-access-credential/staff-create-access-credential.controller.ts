import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffCreateAccessCredentialDto } from './staff-create-access-credential.dto';
import { StaffCreateAccessCredentialUseCase } from './staff-create-access-credential.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffCreateAccessCredentialController {
  constructor(
    private readonly staffCreateAccessCredentialUseCase: StaffCreateAccessCredentialUseCase,
  ) {}

  @Post('extensions/staff/access-credentials')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create staff management access-credential',
  })
  async createAccessCredential(
    @Body() dto: StaffCreateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    return await this.staffCreateAccessCredentialUseCase.execute(dto);
  }
}
