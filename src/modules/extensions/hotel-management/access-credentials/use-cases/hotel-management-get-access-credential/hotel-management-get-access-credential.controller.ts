import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementGetAccessCredentialDto } from './hotel-management-get-access-credential.dto';
import { HotelManagementGetAccessCredentialUseCase } from './hotel-management-get-access-credential.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementGetAccessCredentialController {
  constructor(
    private readonly hotelManagementGetAccessCredentialUseCase: HotelManagementGetAccessCredentialUseCase,
  ) {}

  @Get('extensions/hotel-management/access-credentials/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get hotel management access-credential by id',
  })
  async getAccessCredentialById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<HotelManagementGetAccessCredentialDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    return await this.hotelManagementGetAccessCredentialUseCase.execute({
      ...query,
      id,
    });
  }
}
