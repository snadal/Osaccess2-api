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

import { HotelManagementDeletePermissionUseCase } from './hotel-management-delete-permission.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementDeletePermissionController {
  constructor(
    private readonly hotelManagementDeletePermissionUseCase: HotelManagementDeletePermissionUseCase,
  ) {}

  @Delete('extensions/hotel-management/permissions/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete hotel management permission by id',
  })
  @HttpCode(HttpStatus.OK)
  async deletePermissionById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return this.hotelManagementDeletePermissionUseCase.execute({ id });
  }
}
