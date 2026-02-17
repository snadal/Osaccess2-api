import { Controller, Get, Query, Version } from '@nestjs/common';
import { GetHotelManagmentGuestListDto } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-guest-list/get-hotel-managment-guest-list.dto';
import { GetHotelManagmentGuestListUseCase } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-guest-list/get-hotel-managment-guest-list.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class GetHotelManagmentGuestListController {
  constructor(
    private readonly getHotelManagmentGuestListUseCase: GetHotelManagmentGuestListUseCase,
  ) {}

  @Version('1')
  @Get('extensions/hotel-management/guests')
  async getHotelManagmentGuestList(
    @Query()
    getHotelManagmentGuestListDto: GetHotelManagmentGuestListDto,
  ): Promise<any> {
    return await this.getHotelManagmentGuestListUseCase.execute(
      getHotelManagmentGuestListDto,
    );
  }
}
