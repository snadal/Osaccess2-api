import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelUpdateAccessCredentialDto } from './hotel-update-access-credential.dto';
import { HotelUpdateAccessCredentialUseCase } from './hotel-update-access-credential.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelUpdateAccessCredentialController {
  constructor(
    private readonly hotelUpdateAccessCredentialUseCase: HotelUpdateAccessCredentialUseCase,
  ) {}

  @Put('extensions/hotel/access-credentials/:id')
  @Version('1')
  @RequireRights('hotel.checkin.update')
  @ApiOperation({
    summary: 'Update hotel management access-credential by id',
  })
  async updateAccessCredentialById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelUpdateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    dto.id = id;
    return await this.hotelUpdateAccessCredentialUseCase.execute(dto);
  }
}
