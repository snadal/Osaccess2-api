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
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementUpdateAccessCredentialDto } from './hotel-management-update-access-credential.dto';
import { HotelManagementUpdateAccessCredentialUseCase } from './hotel-management-update-access-credential.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementUpdateAccessCredentialController {
  constructor(
    private readonly hotelManagementUpdateAccessCredentialUseCase: HotelManagementUpdateAccessCredentialUseCase,
  ) {}

  @Put('extensions/hotel-management/access-credentials/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update hotel management access-credential by id',
  })
  async updateAccessCredentialById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelManagementUpdateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    dto.id = id;
    return await this.hotelManagementUpdateAccessCredentialUseCase.execute(dto);
  }
}
