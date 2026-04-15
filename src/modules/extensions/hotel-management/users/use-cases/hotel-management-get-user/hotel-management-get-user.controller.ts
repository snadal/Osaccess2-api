import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementGetUserDto } from './hotel-management-get-user.dto';
import { HotelManagementGetUserUseCase } from './hotel-management-get-user.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementGetUserController {
  constructor(
    private readonly hotelManagementGetUserUseCase: HotelManagementGetUserUseCase,
  ) {}

  @Get('extensions/hotel-management/users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get hotel management user by id',
  })
  async getHotelUserById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<HotelManagementGetUserDto, 'id'>,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.hotelManagementGetUserUseCase.execute({
      ...query,
      id,
    });
  }
}
