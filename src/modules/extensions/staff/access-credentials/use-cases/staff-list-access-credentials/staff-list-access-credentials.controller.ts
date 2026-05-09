import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffListAccessCredentialsDto } from './staff-list-access-credentials.dto';
import { StaffListAccessCredentialsUseCase } from './staff-list-access-credentials.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffListAccessCredentialsController {
  constructor(
    private readonly staffListAccessCredentialsUseCase: StaffListAccessCredentialsUseCase,
  ) {}

  @Get('extensions/staff/access-credentials')
  @Version('1')
  @ApiOperation({
    summary: 'List staff management access-credentials',
  })
  async listAccessCredentials(
    @Query() dto: StaffListAccessCredentialsDto,
  ): Promise<CommonListResponseDto<AccessCredential>> {
    return await this.staffListAccessCredentialsUseCase.execute(dto);
  }
}
