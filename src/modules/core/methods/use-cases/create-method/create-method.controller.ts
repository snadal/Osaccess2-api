import { Body, Controller, Post, Request, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Method } from '../../entities/method.entity';
import { CreateMethodDto } from './create-method.dto';
import { CreateMethodUseCase } from './create-method.use-case';

@SwaggerDecorator('Core - Methods')
@Controller()
export class CreateMethodController {
  constructor(private readonly createMethodUseCase: CreateMethodUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('methods')
  @Version('1')
  @ApiOperation({
    summary: 'Create a new method',
  })
  async createMethod(
    @Request() req: any,
    @Body() createMethodDto: CreateMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    createMethodDto.userCreatorId = req.user.id;
    return await this.createMethodUseCase.execute(createMethodDto);
  }
}
