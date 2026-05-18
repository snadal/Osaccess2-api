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

import { HotelDeleteAccessPolicyUseCase } from './hotel-delete-access-policy.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelDeleteAccessPolicyController {
  constructor(
    private readonly hotelDeleteAccessPolicyUseCase: HotelDeleteAccessPolicyUseCase,
  ) {}

  @Delete('extensions/hotel/access-policies/:id')
  @Version('1')
  @RequireRights('hotel.checkin.update')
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
