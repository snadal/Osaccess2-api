import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

import { GetSessionDto } from './get-session.dto';
import { GetSessionUseCase, SessionData } from './get-session.use-case';

@SwaggerDecorator('Extensions - Session')
@Controller()
export class GetSessionController {
  constructor(private readonly getSessionUseCase: GetSessionUseCase) {}

  @Get('extensions/iam/session')
  @Version('1')
  @ApiOperation({
    summary: 'Get current session (tenant, user, extension settings)',
  })
  async getSession(
    @Query() dto: GetSessionDto,
  ): Promise<CommonSingleResponseDto<SessionData>> {
    return await this.getSessionUseCase.execute(dto);
  }
}
