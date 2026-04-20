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
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementUpdateUserDto } from './hotel-management-update-user.dto';
import { HotelManagementUpdateUserUseCase } from './hotel-management-update-user.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementUpdateUserController {
  constructor(
    private readonly hotelManagementUpdateUserUseCase: HotelManagementUpdateUserUseCase,
  ) {}

  @Put('extensions/hotel-management/users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update hotel management user by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateHotelUserById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelManagementUpdateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    dto.id = id;
    return await this.hotelManagementUpdateUserUseCase.execute(dto);
  }
}
