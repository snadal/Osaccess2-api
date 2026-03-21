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

import { StaffManagementGenerateUserCredentialsDto } from './staff-management-generate-user-credentials.dto';
import { StaffManagementGenerateUserCredentialsUseCase } from './staff-management-generate-user-credentials.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGenerateUserCredentialsController {
  constructor(
    private readonly staffManagementGenerateUserCredentialsUseCase: StaffManagementGenerateUserCredentialsUseCase,
  ) {}

  @Post('extensions/staff-management/users/:id/generate-credentials')
  @Version('1')
  @ApiOperation({
    summary: 'Generate credentials for staff user (create methods)',
  })
  async generateUserCredentials(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementGenerateUserCredentialsDto,
  ): Promise<
    CommonSingleResponseDto<{
      permission: Partial<Permission>;
      methods: Array<Partial<Method>>;
    }>
  > {
    dto.userId = id;
    return await this.staffManagementGenerateUserCredentialsUseCase.execute(
      dto,
    );
  }
}
