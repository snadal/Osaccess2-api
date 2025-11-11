import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { GetLockParamsDto } from './get-lock-params.dto';
import { GetLockParamsUseCase } from './get-lock-params.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class GetLockParamsController {
  constructor(private readonly getLockParamsUseCase: GetLockParamsUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('locks/params')
  @Version('1')
  @ApiOperation({
    summary: 'Get lock params',
  })
  async getLockParams(
    @Query() getLockParamsDto: GetLockParamsDto,
  ): Promise<CommonSingleResponseDto<any>> {
    return await this.getLockParamsUseCase.execute(getLockParamsDto);
  }
}
