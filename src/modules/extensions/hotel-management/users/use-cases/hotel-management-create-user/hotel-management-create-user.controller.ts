import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementCreateUserDto } from './hotel-management-create-user.dto';
import { HotelManagementCreateUserUseCase } from './hotel-management-create-user.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementCreateUserController {
  constructor(
    private readonly hotelManagementCreateUserUseCase: HotelManagementCreateUserUseCase,
  ) {}

  @Post('extensions/hotel-management/users')
  @Version('1')
  @ApiOperation({
    summary: 'Create hotel management user',
  })
  @HttpCode(HttpStatus.CREATED)
  async createHotelUser(
    @Body() dto: HotelManagementCreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.hotelManagementCreateUserUseCase.execute(dto);
  }
}
