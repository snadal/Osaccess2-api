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

import { HotelManagementDeleteAccessKeyUseCase } from './hotel-management-delete-access-key.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementDeleteAccessKeyController {
  constructor(
    private readonly hotelManagementDeleteAccessKeyUseCase: HotelManagementDeleteAccessKeyUseCase,
  ) {}

  @Delete('extensions/hotel-management/access-keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete hotel management access-key by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.hotelManagementDeleteAccessKeyUseCase.execute({ id });
  }
}
