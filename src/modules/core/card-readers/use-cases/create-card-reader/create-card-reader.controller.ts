import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { CardReader } from '../../entities/card-reader.entity';
import { CreateCardReaderDto } from './create-card-reader.dto';
import { CreateCardReaderUseCase } from './create-card-reader.use-case';

@SwaggerDecorator('Core - CardReaders')
@Controller()
export class CreateCardReaderController {
  constructor(
    private readonly createCardReaderUseCase: CreateCardReaderUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('card-readers')
  @Version('1')
  @ApiOperation({
    summary: 'Create card reader',
  })
  async createCardReader(
    @Body() createCardReaderDto: CreateCardReaderDto,
  ): Promise<CommonSingleResponseDto<CardReader>> {
    return await this.createCardReaderUseCase.execute(createCardReaderDto);
  }
}
