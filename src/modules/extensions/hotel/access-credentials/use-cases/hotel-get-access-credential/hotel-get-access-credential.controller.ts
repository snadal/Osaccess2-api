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

import { HotelGetAccessCredentialDto } from './hotel-get-access-credential.dto';
import { HotelGetAccessCredentialUseCase } from './hotel-get-access-credential.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelGetAccessCredentialController {
  constructor(
    private readonly hotelGetAccessCredentialUseCase: HotelGetAccessCredentialUseCase,
  ) {}

  @Get('extensions/hotel/access-credentials/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get hotel management access-credential by id',
  })
  async getAccessCredentialById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<HotelGetAccessCredentialDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    return await this.hotelGetAccessCredentialUseCase.execute({
      ...query,
      id,
    });
  }
}
