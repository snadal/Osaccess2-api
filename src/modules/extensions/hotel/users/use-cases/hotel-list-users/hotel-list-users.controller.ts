import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HotelListUsersDto } from './hotel-list-users.dto';
import { HotelListUsersUseCase } from './hotel-list-users.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelListUsersController {
  constructor(
    private readonly hotelListUsersUseCase: HotelListUsersUseCase,
  ) {}

  @Version('1')
  @Get('extensions/hotel/users')
  @ApiOperation({
    summary: 'List hotel management users',
  })
  async listHotelUsers(
    @Query() dto: HotelListUsersDto,
  ): Promise<CommonListResponseDto<User>> {
    return await this.hotelListUsersUseCase.execute(dto);
  }
}
