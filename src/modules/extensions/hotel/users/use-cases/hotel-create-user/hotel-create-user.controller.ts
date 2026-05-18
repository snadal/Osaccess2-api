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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelCreateUserDto } from './hotel-create-user.dto';
import { HotelCreateUserUseCase } from './hotel-create-user.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelCreateUserController {
  constructor(
    private readonly hotelCreateUserUseCase: HotelCreateUserUseCase,
  ) {}

  @Post('extensions/hotel/users')
  @Version('1')
  @RequireRights('hotel.checkin.create')
  @ApiOperation({
    summary: 'Create hotel management user',
  })
  @HttpCode(HttpStatus.CREATED)
  async createHotelUser(
    @Body() dto: HotelCreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.hotelCreateUserUseCase.execute(dto);
  }
}
