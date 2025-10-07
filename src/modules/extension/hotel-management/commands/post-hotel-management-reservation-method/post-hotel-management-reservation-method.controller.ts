import { Controller, Post, Body, Request, Param } from '@nestjs/common';
import { PostHotelManagementReservationMethodDto } from './post-hotel-management-reservation-method.dto';
import { PostHotelManagementReservationMethodUseCase } from './post-hotel-management-reservation-method.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
