import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Method } from '../../entities/method.entity';
import { GetMethodDto } from './get-method.dto';
import { GetMethodUseCase } from './get-method.use-case';

@SwaggerDecorator('Core - Methods')
@Controller()
export class GetMethodController {
  constructor(private readonly getMethodUseCase: GetMethodUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('methods/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get method by ID',
  })
  async getMethodById(
    @Param('id') id: number,
    @Query() getMethodDto: GetMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    getMethodDto.id = Number(id);
    return await this.getMethodUseCase.execute(getMethodDto);
  }
}
