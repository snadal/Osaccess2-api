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

import { HotelManagementDeleteAccessPolicyUseCase } from './hotel-management-delete-access-policy.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementDeleteAccessPolicyController {
  constructor(
    private readonly hotelManagementDeleteAccessPolicyUseCase: HotelManagementDeleteAccessPolicyUseCase,
  ) {}

  @Delete('extensions/hotel-management/access-policies/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete hotel management access-policy by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return this.hotelManagementDeleteAccessPolicyUseCase.execute({ id });
  }
}
