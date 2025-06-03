import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostHotelManagementCheckInDto } from './post-hotel-management-check-in.dto';
import { PostHotelManagementCheckInUseCase } from './post-hotel-management-check-in.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

@Controller('hotel-management/check-in')
export class PostHotelManagementCheckInController {
  constructor(
    private readonly postHotelManagementCheckInUseCase: PostHotelManagementCheckInUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post()
  async postHotelManagementCheckIn(
    @Body() postHotelManagementCheckInDto: PostHotelManagementCheckInDto,
  ): Promise<any> {
    return await this.postHotelManagementCheckInUseCase.execute(
      postHotelManagementCheckInDto,
    );
  }
}
