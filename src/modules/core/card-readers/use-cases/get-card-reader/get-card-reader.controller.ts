import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { CardReader } from '../../entities/card-reader.entity';
import { GetCardReaderDto } from './get-card-reader.dto';
import { GetCardReaderUseCase } from './get-card-reader.use-case';

@SwaggerDecorator('Core - CardReaders')
@Controller()
export class GetCardReaderController {
  constructor(private readonly getCardReaderUseCase: GetCardReaderUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('card-readers/:id')
  @Version('1')
  @ApiOperation({ summary: 'Get card reader by ID' })
  async getCardReaderById(
    @Param('id') id: number,
    @Query() getCardReaderDto: GetCardReaderDto,
  ): Promise<CommonSingleResponseDto<CardReader>> {
    getCardReaderDto.id = Number(id);
    return await this.getCardReaderUseCase.execute(getCardReaderDto);
  }
}
