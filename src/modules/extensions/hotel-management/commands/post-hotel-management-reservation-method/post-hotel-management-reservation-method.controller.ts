import { Body, Controller, Param, Post, Request } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { PostHotelManagementReservationMethodDto } from 'src/modules/extensions/hotel-management/commands/post-hotel-management-reservation-method/post-hotel-management-reservation-method.dto';
import { PostHotelManagementReservationMethodUseCase } from 'src/modules/extensions/hotel-management/commands/post-hotel-management-reservation-method/post-hotel-management-reservation-method.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class PostHotelManagementReservationMethodController {
  constructor(
    private readonly postHotelManagementReservationMethodUseCase: PostHotelManagementReservationMethodUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/extensions/hotel-management/reservation/:id/method')
  async postHotelManagementReservationMethod(
    @Request() req: any,
    @Param('id') id: number,
    @Body()
    postHotelManagementReservationMethodDto: PostHotelManagementReservationMethodDto,
  ): Promise<any> {
    postHotelManagementReservationMethodDto.userCreatorId = req.user.id;
    return await this.postHotelManagementReservationMethodUseCase.execute(
      postHotelManagementReservationMethodDto,
    );
  }
}
