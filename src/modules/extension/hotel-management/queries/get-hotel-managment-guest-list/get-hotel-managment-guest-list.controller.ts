import { Controller, Get, Query } from '@nestjs/common';
import { GetHotelManagmentGuestListDto } from './get-hotel-managment-guest-list.dto';
import { GetHotelManagmentGuestListUseCase } from './get-hotel-managment-guest-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Extension - Hotel Management - Guest List')
@Controller()
export class GetHotelManagmentGuestListController {
  constructor(
    private readonly getHotelManagmentGuestListUseCase: GetHotelManagmentGuestListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/hotel-management/guests')
  async getHotelManagmentGuestList(
    @Query()
    getHotelManagmentGuestListDto: GetHotelManagmentGuestListDto,
  ): Promise<any> {
    return await this.getHotelManagmentGuestListUseCase.execute(
      getHotelManagmentGuestListDto,
    );
  }
}
