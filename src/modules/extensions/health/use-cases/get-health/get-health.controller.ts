import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetHealthUseCase } from './get-health.use-case';

@SwaggerDecorator('Extensions - Health')
@Controller()
export class GetHealthController {
  constructor(private readonly getHealthUseCase: GetHealthUseCase) {}

  @Public()
  @Get('extensions/health')
  @Version('1')
  @ApiOperation({
    summary: 'Health check endpoint',
  })
  async getHealth(): Promise<any> {
    return this.getHealthUseCase.execute();
  }
}
