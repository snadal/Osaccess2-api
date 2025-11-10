import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Method } from '../../entities/method.entity';
import { ListMethodsDto } from './list-methods.dto';
import { ListMethodsUseCase } from './list-methods.use-case';

@SwaggerDecorator('Core - Methods')
@Controller()
export class ListMethodsController {
  constructor(private readonly listMethodsUseCase: ListMethodsUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('methods')
  @Version('1')
  @ApiOperation({
    summary: 'List methods',
  })
  async listMethods(
    @Query() listMethodsDto: ListMethodsDto,
  ): Promise<CommonListResponseDto<Method>> {
    return await this.listMethodsUseCase.execute(listMethodsDto);
  }
}
