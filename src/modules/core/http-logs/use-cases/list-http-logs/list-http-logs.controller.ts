import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HttpLog } from '../../entities/http-log.entity';
import { ListHttpLogsDto } from './list-http-logs.dto';
import { ListHttpLogsUseCase } from './list-http-logs.use-case';

@SwaggerDecorator('Core - Http Logs')
@Controller()
export class ListHttpLogsController {
  constructor(private readonly listHttpLogsUseCase: ListHttpLogsUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('http-logs')
  @Version('1')
  @ApiOperation({
    summary: 'List http logs',
  })
  async listHttpLogs(
    @Query() listHttpLogsDto: ListHttpLogsDto,
  ): Promise<CommonListResponseDto<HttpLog>> {
    return await this.listHttpLogsUseCase.execute(listHttpLogsDto);
  }
}
