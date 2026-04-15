import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffManagementListAccessCredentialsDto } from './staff-management-list-access-credentials.dto';
import { StaffManagementListAccessCredentialsUseCase } from './staff-management-list-access-credentials.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListAccessCredentialsController {
  constructor(
    private readonly staffManagementListAccessCredentialsUseCase: StaffManagementListAccessCredentialsUseCase,
  ) {}

  @Get('extensions/staff-management/access-credentials')
  @Version('1')
  @ApiOperation({
    summary: 'List staff management access-credentials',
  })
  async listAccessCredentials(
    @Query() dto: StaffManagementListAccessCredentialsDto,
  ): Promise<CommonListResponseDto<AccessCredential>> {
    return await this.staffManagementListAccessCredentialsUseCase.execute(dto);
  }
}
