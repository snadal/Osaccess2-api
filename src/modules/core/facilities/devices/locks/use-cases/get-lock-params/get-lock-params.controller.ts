import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { GetLockParamsResponseDto } from './get-lock-params.dto';
import { GetLockParamsUseCase } from './get-lock-params.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class GetLockParamsController {
  constructor(private readonly getLockParamsUseCase: GetLockParamsUseCase) {}

  @Get('locks/params')
  @Version('1')
  @ApiOperation({
    summary: 'Get lock params',
  })
  async getLockParams(): Promise<
    CommonSingleResponseDto<GetLockParamsResponseDto>
  > {
    return await this.getLockParamsUseCase.execute();
  }
}
