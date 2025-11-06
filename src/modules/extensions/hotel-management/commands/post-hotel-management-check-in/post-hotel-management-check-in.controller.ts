import { Body, Controller, Post, Request } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { PostHotelManagementCheckInDto } from 'src/modules/extensions/hotel-management/commands/post-hotel-management-check-in/post-hotel-management-check-in.dto';
import { PostHotelManagementCheckInUseCase } from 'src/modules/extensions/hotel-management/commands/post-hotel-management-check-in/post-hotel-management-check-in.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class PostHotelManagementCheckInController {
  constructor(
    private readonly postHotelManagementCheckInUseCase: PostHotelManagementCheckInUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/extensions/hotel-management/check-in')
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
