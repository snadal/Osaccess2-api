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

import { HotelDeleteAccessCredentialUseCase } from './hotel-delete-access-credential.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelDeleteAccessCredentialController {
  constructor(
    private readonly hotelDeleteAccessCredentialUseCase: HotelDeleteAccessCredentialUseCase,
  ) {}

  @Delete('extensions/hotel/access-credentials/:id')
  @Version('1')
  @RequireRights('hotel.checkin.update')
  @ApiOperation({
    summary: 'Delete hotel management access-credential by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessCredentialById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.hotelDeleteAccessCredentialUseCase.execute({
      id,
    });
  }
}
