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

import { HotelManagementGenerateUserAccessCredentialsDto } from './hotel-management-generate-user-access-credentials.dto';
import { HotelManagementGenerateUserAccessCredentialsUseCase } from './hotel-management-generate-user-access-credentials.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementGenerateUserAccessCredentialsController {
  constructor(
    private readonly hotelManagementGenerateUserAccessCredentialsUseCase: HotelManagementGenerateUserAccessCredentialsUseCase,
  ) {}

  @Post('extensions/hotel-management/users/:id/generate-access-credentials')
  @Version('1')
  @ApiOperation({
    summary:
      'Generate access-credentials for hotel user (create access-credentials)',
  })
  async generateUserAccessCredentials(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelManagementGenerateUserAccessCredentialsDto,
  ): Promise<
    CommonSingleResponseDto<{
      accessPolicy: Partial<AccessPolicy>;
      accessCredentials: Array<Partial<AccessCredential>>;
    }>
  > {
    return await this.hotelManagementGenerateUserAccessCredentialsUseCase.execute(
      id,
      dto,
    );
  }
}
