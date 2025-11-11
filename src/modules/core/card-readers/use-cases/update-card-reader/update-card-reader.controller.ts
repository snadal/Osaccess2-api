import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { CardReader } from '../../entities/card-reader.entity';
import { UpdateCardReaderDto } from './update-card-reader.dto';
import { UpdateCardReaderUseCase } from './update-card-reader.use-case';

@SwaggerDecorator('Core - CardReaders')
@Controller()
export class UpdateCardReaderController {
  constructor(
    private readonly updateCardReaderUseCase: UpdateCardReaderUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('card-readers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update card reader by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateCardReaderById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCardReaderDto: UpdateCardReaderDto,
  ): Promise<CommonSingleResponseDto<CardReader>> {
    updateCardReaderDto.id = id;
    return await this.updateCardReaderUseCase.execute(updateCardReaderDto);
  }
}
