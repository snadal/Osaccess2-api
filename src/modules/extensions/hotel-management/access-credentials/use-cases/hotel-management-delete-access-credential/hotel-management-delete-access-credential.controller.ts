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

import { HotelManagementDeleteAccessCredentialUseCase } from './hotel-management-delete-access-credential.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementDeleteAccessCredentialController {
  constructor(
    private readonly hotelManagementDeleteAccessCredentialUseCase: HotelManagementDeleteAccessCredentialUseCase,
  ) {}

  @Delete('extensions/hotel-management/access-credentials/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete hotel management access-credential by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessCredentialById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.hotelManagementDeleteAccessCredentialUseCase.execute({
      id,
    });
  }
}
