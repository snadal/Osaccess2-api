import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffManagementSendCredentialsDto } from './staff-management-send-credentials.dto';
import { StaffManagementSendCredentialsUseCase } from './staff-management-send-credentials.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementSendCredentialsController {
  constructor(
    private readonly staffManagementSendCredentialsUseCase: StaffManagementSendCredentialsUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('extensions/staff-management/send-credentials')
  @Version('1')
  @ApiOperation({
    summary: 'Send credentials to staff member (create methods)',
  })
  async sendCredentials(
    @Body()
    staffManagementSendCredentialsDto: StaffManagementSendCredentialsDto,
  ): Promise<CommonListResponseDto<Method>> {
    return await this.staffManagementSendCredentialsUseCase.execute(
      staffManagementSendCredentialsDto,
    );
  }
}
