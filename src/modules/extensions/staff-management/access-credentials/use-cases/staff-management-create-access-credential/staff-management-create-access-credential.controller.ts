import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementCreateAccessCredentialDto } from './staff-management-create-access-credential.dto';
import { StaffManagementCreateAccessCredentialUseCase } from './staff-management-create-access-credential.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreateAccessCredentialController {
  constructor(
    private readonly staffManagementCreateAccessCredentialUseCase: StaffManagementCreateAccessCredentialUseCase,
  ) {}

  @Post('extensions/staff-management/access-credentials')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management access-credential',
  })
  async createAccessCredential(
    @Body() dto: StaffManagementCreateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    return await this.staffManagementCreateAccessCredentialUseCase.execute(dto);
  }
}
