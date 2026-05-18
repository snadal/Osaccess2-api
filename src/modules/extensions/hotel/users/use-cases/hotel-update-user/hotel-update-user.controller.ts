import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelUpdateUserDto } from './hotel-update-user.dto';
import { HotelUpdateUserUseCase } from './hotel-update-user.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelUpdateUserController {
  constructor(
    private readonly hotelUpdateUserUseCase: HotelUpdateUserUseCase,
  ) {}

  @Put('extensions/hotel/users/:id')
  @Version('1')
  @RequireRights('hotel.checkin.update')
  @ApiOperation({
    summary: 'Update hotel management user by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateHotelUserById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelUpdateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    dto.id = id;
    return await this.hotelUpdateUserUseCase.execute(dto);
  }
}
