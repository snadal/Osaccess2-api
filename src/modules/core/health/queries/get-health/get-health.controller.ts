import { Controller, Get } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetHealthUseCase } from 'src/modules/core/health/queries/get-health/get-health.use-case';
import { Public } from 'src/modules/extension/auth/decorators/public.decorator';

@SwaggerDecorator('Core - Health')
@Controller()
export class GetHealthController {
  constructor(private readonly getHealthUseCase: GetHealthUseCase) {}

  @Public()
  @Get('v1/health')
  async getHealth(): Promise<any> {
    return this.getHealthUseCase.execute();
  }
}
