import { Controller, Get } from '@nestjs/common';
import { GetHealthUseCase } from './get-health.use-case';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - Health')
@Controller('health')
export class GetHealthController {
  constructor(private readonly getHealthUseCase: GetHealthUseCase) {}

  @Get()
  async getHealth() {
    return this.getHealthUseCase.execute();
  }
}
