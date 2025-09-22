import { Controller, Post, Body, Request } from '@nestjs/common';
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
    @Request() req: any,
    @Body() postHotelManagementCheckInDto: PostHotelManagementCheckInDto,
  ): Promise<any> {
    try {
      postHotelManagementCheckInDto.userCreatorId = req.user.id;
      console.log(
        'postHotelManagementCheckInDto',
        postHotelManagementCheckInDto,
      );

      const result = await this.postHotelManagementCheckInUseCase.execute(
        postHotelManagementCheckInDto,
      );

      return result;
    } catch (error) {
      console.error('Error in postHotelManagementCheckIn controller:', error);
      throw error; // Re-lanzar el error para que el exception filter lo maneje
    }
  }
}
