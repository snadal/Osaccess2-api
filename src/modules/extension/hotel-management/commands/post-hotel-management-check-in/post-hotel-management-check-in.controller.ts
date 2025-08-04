import { Controller, Post, Body } from '@nestjs/common';
import { PostHotelManagementCheckInDto } from './post-hotel-management-check-in.dto';
import { PostHotelManagementCheckInUseCase } from './post-hotel-management-check-in.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

@Controller()
export class PostHotelManagementCheckInController {
  constructor(
    private readonly postHotelManagementCheckInUseCase: PostHotelManagementCheckInUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/hotel-management/check-in')
  async postHotelManagementCheckIn(
    @Body() postHotelManagementCheckInDto: PostHotelManagementCheckInDto,
  ): Promise<any> {
    return await this.postHotelManagementCheckInUseCase.execute(
      postHotelManagementCheckInDto,
    );
  }
}
