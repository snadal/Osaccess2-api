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

import { HotelManagementGenerateUserCredentialsDto } from './hotel-management-generate-user-credentials.dto';
import { HotelManagementGenerateUserCredentialsUseCase } from './hotel-management-generate-user-credentials.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementGenerateUserCredentialsController {
  constructor(
    private readonly hotelManagementGenerateUserCredentialsUseCase: HotelManagementGenerateUserCredentialsUseCase,
  ) {}

  @Post('extensions/hotel-management/users/:id/generate-credentials')
  @Version('1')
  @ApiOperation({
    summary: 'Generate credentials for hotel user (create methods)',
  })
  async generateUserCredentials(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelManagementGenerateUserCredentialsDto,
  ): Promise<
    CommonSingleResponseDto<{
      permission: Partial<Permission>;
      methods: Array<Partial<Method>>;
    }>
  > {
    return await this.hotelManagementGenerateUserCredentialsUseCase.execute(
      id,
      dto,
    );
  }
}
