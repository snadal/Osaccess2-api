import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PostHotelManagementCheckInDto } from './post-hotel-management-check-in.dto';
import { PostHotelManagementCheckInUseCase } from './post-hotel-management-check-in.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';

@Controller('hotel-management/check-in')
export class PostHotelManagementCheckInController {
  constructor(
    private readonly postHotelManagementCheckInUseCase: PostHotelManagementCheckInUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async postHotelManagementCheckIn(
    @Body() postHotelManagementCheckInDto: PostHotelManagementCheckInDto,
  ): Promise<any> {
    return await this.postHotelManagementCheckInUseCase.execute(
      postHotelManagementCheckInDto,
    );
  }
}
