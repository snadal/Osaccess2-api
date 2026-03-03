import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

import { SessionManagementGetSessionDto } from './session-management-get-session.dto';
import {
  SessionManagementGetSessionUseCase,
  SessionManagementSessionData,
} from './session-management-get-session.use-case';

@SwaggerDecorator('Extensions - Session Management')
@Controller()
export class SessionManagementGetSessionController {
  constructor(
    private readonly sessionManagementGetSessionUseCase: SessionManagementGetSessionUseCase,
  ) {}

  @Get('extensions/session-management/session')
  @Version('1')
  @ApiOperation({
    summary: 'Get current session (tenant, user, extension settings)',
  })
  async getSession(
    @Query() dto: SessionManagementGetSessionDto,
  ): Promise<CommonSingleResponseDto<SessionManagementSessionData>> {
    return await this.sessionManagementGetSessionUseCase.execute(dto);
  }
}
