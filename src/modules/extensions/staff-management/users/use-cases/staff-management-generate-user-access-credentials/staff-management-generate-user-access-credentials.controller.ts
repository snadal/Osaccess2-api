import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGenerateUserAccessCredentialsDto } from './staff-management-generate-user-access-credentials.dto';
import { StaffManagementGenerateUserAccessCredentialsUseCase } from './staff-management-generate-user-access-credentials.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGenerateUserAccessCredentialsController {
  constructor(
    private readonly staffManagementGenerateUserAccessCredentialsUseCase: StaffManagementGenerateUserAccessCredentialsUseCase,
  ) {}

  @Post('extensions/staff-management/users/:id/generate-access-credentials')
  @Version('1')
  @ApiOperation({
    summary:
      'Generate access-credentials for staff user (create access-credentials)',
  })
  async generateUserAccessCredentials(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementGenerateUserAccessCredentialsDto,
  ): Promise<
    CommonSingleResponseDto<{
      accessPolicy: Partial<AccessPolicy>;
      accessCredentials: Array<Partial<AccessCredential>>;
    }>
  > {
    dto.userId = id;
    return await this.staffManagementGenerateUserAccessCredentialsUseCase.execute(
      dto,
    );
  }
}
