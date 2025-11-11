import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { CardReader } from '../../entities/card-reader.entity';
import { ListCardReadersDto } from './list-card-readers.dto';
import { ListCardReadersUseCase } from './list-card-readers.use-case';

@SwaggerDecorator('Core - CardReaders')
@Controller()
export class ListCardReadersController {
  constructor(
    private readonly listCardReadersUseCase: ListCardReadersUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('card-readers')
  @Version('1')
  @ApiOperation({
    summary: 'Get card reader list',
  })
  async listCardReaders(
    @Query() listCardReadersDto: ListCardReadersDto,
  ): Promise<CommonListResponseDto<CardReader>> {
    return this.listCardReadersUseCase.execute(listCardReadersDto);
  }
}
