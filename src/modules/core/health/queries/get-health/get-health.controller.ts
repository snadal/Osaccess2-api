import { Controller, Get } from '@nestjs/common';
import { GetHealthUseCase } from './get-health.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Public } from 'src/modules/extension/auth/decorators/public.decorator';

@SwaggerDecorator('Core - Health')
@Controller()
export class GetHealthController {
  constructor(private readonly getHealthUseCase: GetHealthUseCase) {}

  @Public()
  @Get('v1/health')
  async getHealth() {
    return this.getHealthUseCase.execute();
  }
}
