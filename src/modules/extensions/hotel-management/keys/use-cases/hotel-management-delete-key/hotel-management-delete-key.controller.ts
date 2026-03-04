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

import { HotelManagementDeleteKeyUseCase } from './hotel-management-delete-key.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementDeleteKeyController {
  constructor(
    private readonly hotelManagementDeleteKeyUseCase: HotelManagementDeleteKeyUseCase,
  ) {}

  @Delete('extensions/hotel-management/keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete hotel management key by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteKeyById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.hotelManagementDeleteKeyUseCase.execute({ id });
  }
}
