import { Controller, Get } from '@nestjs/common';
import { GetHealthUseCase } from 'src/modules/core/health/queries/get-health/get-health.use-case';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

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
