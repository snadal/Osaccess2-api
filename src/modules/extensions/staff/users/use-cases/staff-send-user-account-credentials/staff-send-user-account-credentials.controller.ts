import {
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffSendUserAccountCredentialsParamsDto } from './staff-send-user-account-credentials.dto';
import { StaffSendUserAccountCredentialsUseCase } from './staff-send-user-account-credentials.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffSendUserAccountCredentialsController {
  constructor(
    private readonly staffSendUserAccountCredentialsUseCase: StaffSendUserAccountCredentialsUseCase,
  ) {}

  @Post('extensions/staff/users/:id/send-account-credentials')
  @Version('1')
  @RequireRights('staff.users.update')
  @ApiOperation({
    summary: 'Reset OSAccess password and email credentials to staff user',
  })
  @HttpCode(HttpStatus.OK)
  async sendAccountCredentials(
    @Param() params: StaffSendUserAccountCredentialsParamsDto,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.staffSendUserAccountCredentialsUseCase.execute(params.id);
  }
}
