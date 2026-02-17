import { Body, Controller, Post, Request, Version } from '@nestjs/common';
import { PostHotelManagementCheckInDto } from 'src/modules/extensions/hotel-management/commands/post-hotel-management-check-in/post-hotel-management-check-in.dto';
import { PostHotelManagementCheckInUseCase } from 'src/modules/extensions/hotel-management/commands/post-hotel-management-check-in/post-hotel-management-check-in.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class PostHotelManagementCheckInController {
  constructor(
    private readonly postHotelManagementCheckInUseCase: PostHotelManagementCheckInUseCase,
  ) {}

  @Version('1')
  @Post('extensions/hotel-management/check-in')
  async postHotelManagementCheckIn(
    @Request() req: any,
    @Body() postHotelManagementCheckInDto: PostHotelManagementCheckInDto,
  ): Promise<any> {
    postHotelManagementCheckInDto.userCreatorId = req.user.id;
    return await this.postHotelManagementCheckInUseCase.execute(
      postHotelManagementCheckInDto,
    );
  }
}
