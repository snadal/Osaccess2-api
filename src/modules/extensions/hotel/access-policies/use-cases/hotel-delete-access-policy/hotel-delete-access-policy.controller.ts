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

import { HotelDeleteAccessPolicyUseCase } from './hotel-delete-access-policy.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelDeleteAccessPolicyController {
  constructor(
    private readonly hotelDeleteAccessPolicyUseCase: HotelDeleteAccessPolicyUseCase,
  ) {}

  @Delete('extensions/hotel/access-policies/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete hotel management access-policy by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return this.hotelDeleteAccessPolicyUseCase.execute({ id });
  }
}
