import { Controller, Param, ParseIntPipe, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Method } from '../../../entities/method.entity';
import { CreateIcCardDto } from './create-ic-card.dto';
import { CreateIcCardUseCase } from './create-ic-card.use-case';

@SwaggerDecorator('Core - Methods')
@Controller()
export class CreateIcCardController {
  constructor(private readonly createIcCardUseCase: CreateIcCardUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('method/:id/ic-card')
  @Version('1')
  @ApiOperation({
    summary: 'Create IC card for method by ID',
  })
  async createIcCard(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonSingleResponseDto<Method>> {
    const createIcCardDto: CreateIcCardDto = { methodId: id };
    return await this.createIcCardUseCase.execute(createIcCardDto);
  }
}
