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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { HotelDeleteUserUseCase } from './hotel-delete-user.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelDeleteUserController {
  constructor(
    private readonly hotelDeleteUserUseCase: HotelDeleteUserUseCase,
  ) {}

  @Delete('extensions/hotel/users/:id')
  @Version('1')
  @RequireRights('hotel.checkin.update')
  @ApiOperation({
    summary: 'Delete hotel management user by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteHotelUserById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.hotelDeleteUserUseCase.execute({ id });
  }
}
