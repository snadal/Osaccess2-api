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

import { HotelDeleteAccessKeyUseCase } from './hotel-delete-access-key.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelDeleteAccessKeyController {
  constructor(
    private readonly hotelDeleteAccessKeyUseCase: HotelDeleteAccessKeyUseCase,
  ) {}

  @Delete('extensions/hotel/access-keys/:id')
  @Version('1')
  @RequireRights('hotel.checkin.update')
  @ApiOperation({
    summary: 'Delete hotel management access-key by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.hotelDeleteAccessKeyUseCase.execute({ id });
  }
}
