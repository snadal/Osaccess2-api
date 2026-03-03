import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGenerateMemberCredentialsDto } from './staff-management-generate-member-credentials.dto';
import { StaffManagementGenerateMemberCredentialsUseCase } from './staff-management-generate-member-credentials.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGenerateMemberCredentialsController {
  constructor(
    private readonly staffManagementGenerateMemberCredentialsUseCase: StaffManagementGenerateMemberCredentialsUseCase,
  ) {}

  @Post('extensions/staff-management/members/:id/generate-credentials')
  @Version('1')
  @ApiOperation({
    summary: 'Generate credentials for staff member (create methods)',
  })
  async generateMemberCredentials(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementGenerateMemberCredentialsDto,
  ): Promise<
    CommonSingleResponseDto<{
      permission: Partial<Permission>;
      methods: Array<Partial<Method>>;
    }>
  > {
    return await this.staffManagementGenerateMemberCredentialsUseCase.execute(
      id,
      dto,
    );
  }
}
