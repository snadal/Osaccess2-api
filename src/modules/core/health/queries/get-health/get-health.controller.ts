import { Controller, Get } from '@nestjs/common';
import { GetHealthUseCase } from './get-health.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Health')
@Controller()
export class GetHealthController {
  constructor(private readonly getHealthUseCase: GetHealthUseCase) {}

  @Get('health')
  async getHealth() {
    return this.getHealthUseCase.execute();
  }
}
