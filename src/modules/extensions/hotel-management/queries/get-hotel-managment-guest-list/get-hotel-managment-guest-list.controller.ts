import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetHotelManagmentGuestListDto } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-guest-list/get-hotel-managment-guest-list.dto';
import { GetHotelManagmentGuestListUseCase } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-guest-list/get-hotel-managment-guest-list.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class GetHotelManagmentGuestListController {
  constructor(
    private readonly getHotelManagmentGuestListUseCase: GetHotelManagmentGuestListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/extensions/hotel-management/guests')
  async getHotelManagmentGuestList(
    @Query()
    getHotelManagmentGuestListDto: GetHotelManagmentGuestListDto,
  ): Promise<any> {
    return await this.getHotelManagmentGuestListUseCase.execute(
      getHotelManagmentGuestListDto,
    );
  }
}
