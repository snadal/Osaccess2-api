import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HttpLog } from '../../entities/http-log.entity';
import { CreateHttpLogDto } from './create-http-log.dto';
import { CreateHttpLogUseCase } from './create-http-log.use-case';

@SwaggerDecorator('Core - Http Logs')
@Controller()
export class CreateHttpLogController {
  constructor(private readonly createHttpLogUseCase: CreateHttpLogUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('http-logs')
  @Version('1')
  @ApiOperation({
    summary: 'Create a new http log',
  })
  async createHttpLog(
    @Body() createHttpLogDto: CreateHttpLogDto,
  ): Promise<CommonSingleResponseDto<HttpLog>> {
    return await this.createHttpLogUseCase.execute(createHttpLogDto);
  }
}
