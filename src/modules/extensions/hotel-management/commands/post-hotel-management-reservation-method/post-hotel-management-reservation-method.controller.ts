import {
  Body,
  Controller,
  Param,
  Post,
  Request,
  Version,
} from '@nestjs/common';
import { PostHotelManagementReservationMethodDto } from 'src/modules/extensions/hotel-management/commands/post-hotel-management-reservation-method/post-hotel-management-reservation-method.dto';
import { PostHotelManagementReservationMethodUseCase } from 'src/modules/extensions/hotel-management/commands/post-hotel-management-reservation-method/post-hotel-management-reservation-method.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class PostHotelManagementReservationMethodController {
  constructor(
    private readonly postHotelManagementReservationMethodUseCase: PostHotelManagementReservationMethodUseCase,
  ) {}

  @Version('1')
  @Post('extensions/hotel-management/reservation/:id/method')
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
