import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { HotelManagementDeleteUserUseCase } from './hotel-management-delete-user.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementDeleteUserController {
  constructor(
    private readonly hotelManagementDeleteUserUseCase: HotelManagementDeleteUserUseCase,
  ) {}

  @Delete('extensions/hotel-management/users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete hotel management user by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteHotelUserById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.hotelManagementDeleteUserUseCase.execute({ id });
  }
}
