import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementSendCredentialsDto } from './staff-management-send-credentials.dto';
import { StaffManagementSendCredentialsUseCase } from './staff-management-send-credentials.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementSendCredentialsController {
  constructor(
    private readonly staffManagementSendCredentialsUseCase: StaffManagementSendCredentialsUseCase,
  ) {}

  @Post('extensions/staff-management/send-credentials')
  @Version('1')
  @ApiOperation({
    summary: 'Send credentials to staff member (create methods)',
  })
  async sendCredentials(
    @Body()
    staffManagementSendCredentialsDto: StaffManagementSendCredentialsDto,
  ): Promise<
    CommonSingleResponseDto<{
      permission: Partial<Permission>;
      methods: Array<Partial<Method>>;
    }>
  > {
    return await this.staffManagementSendCredentialsUseCase.execute(
      staffManagementSendCredentialsDto,
    );
  }
}
