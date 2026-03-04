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

import { HotelManagementDeleteMethodUseCase } from './hotel-management-delete-method.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementDeleteMethodController {
  constructor(
    private readonly hotelManagementDeleteMethodUseCase: HotelManagementDeleteMethodUseCase,
  ) {}

  @Delete('extensions/hotel-management/methods/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete hotel management method by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteMethodById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.hotelManagementDeleteMethodUseCase.execute({ id });
  }
}
