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

import { HotelGenerateUserAccessCredentialsDto } from './hotel-generate-user-access-credentials.dto';
import { HotelGenerateUserAccessCredentialsUseCase } from './hotel-generate-user-access-credentials.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelGenerateUserAccessCredentialsController {
  constructor(
    private readonly hotelGenerateUserAccessCredentialsUseCase: HotelGenerateUserAccessCredentialsUseCase,
  ) {}

  @Post('extensions/hotel/users/:id/generate-access-credentials')
  @Version('1')
  @RequireRights('hotel.checkin.create')
  @ApiOperation({
    summary:
      'Generate access-credentials for hotel user (create access-credentials)',
  })
  async generateUserAccessCredentials(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelGenerateUserAccessCredentialsDto,
  ): Promise<
    CommonSingleResponseDto<{
      accessPolicy: Partial<AccessPolicy>;
      accessCredentials: Array<Partial<AccessCredential>>;
    }>
  > {
    return await this.hotelGenerateUserAccessCredentialsUseCase.execute(
      id,
      dto,
    );
  }
}
