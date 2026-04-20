import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HotelManagementListUsersDto } from './hotel-management-list-users.dto';
import { HotelManagementListUsersUseCase } from './hotel-management-list-users.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementListUsersController {
  constructor(
    private readonly hotelManagementListUsersUseCase: HotelManagementListUsersUseCase,
  ) {}

  @Version('1')
  @Get('extensions/hotel-management/users')
  @ApiOperation({
    summary: 'List hotel management users',
  })
  async listHotelUsers(
    @Query() dto: HotelManagementListUsersDto,
  ): Promise<CommonListResponseDto<User>> {
    return await this.hotelManagementListUsersUseCase.execute(dto);
  }
}
