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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffGenerateUserAccessCredentialsDto } from './staff-generate-user-access-credentials.dto';
import { StaffGenerateUserAccessCredentialsUseCase } from './staff-generate-user-access-credentials.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffGenerateUserAccessCredentialsController {
  constructor(
    private readonly staffGenerateUserAccessCredentialsUseCase: StaffGenerateUserAccessCredentialsUseCase,
  ) {}

  @Post('extensions/staff/users/:id/generate-access-credentials')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary:
      'Generate access-credentials for staff user (create access-credentials)',
  })
  async generateUserAccessCredentials(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffGenerateUserAccessCredentialsDto,
  ): Promise<
    CommonSingleResponseDto<{
      accessPolicy: Partial<AccessPolicy>;
      accessCredentials: Array<Partial<AccessCredential>>;
    }>
  > {
    dto.userId = id;
    return await this.staffGenerateUserAccessCredentialsUseCase.execute(dto);
  }
}
