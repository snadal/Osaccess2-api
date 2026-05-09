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

import { HotelGetUserDto } from './hotel-get-user.dto';
import { HotelGetUserUseCase } from './hotel-get-user.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelGetUserController {
  constructor(
    private readonly hotelGetUserUseCase: HotelGetUserUseCase,
  ) {}

  @Get('extensions/hotel/users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get hotel management user by id',
  })
  async getHotelUserById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<HotelGetUserDto, 'id'>,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.hotelGetUserUseCase.execute({
      ...query,
      id,
    });
  }
}
