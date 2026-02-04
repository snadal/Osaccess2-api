import { Controller, Get, Query } from '@nestjs/common';
import { GetCardOsAccessCardUpsmParamsDto } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.dto';
import { GetCardOsAccessCardUpsmParamsUseCase } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Integrations - CardOSAccess - Card')
@Controller()
export class GetCardOsAccessCardUpsmParamsController {
  constructor(
    private readonly getCardOsAccessCardUpsmParamsUseCase: GetCardOsAccessCardUpsmParamsUseCase,
  ) {}

  @Get('v1/integrations/cardosaccess/cardupsm-params')
  async getCardUpsmParams(
    @Query() getCardOsAccessCardUpsmParamsDto: GetCardOsAccessCardUpsmParamsDto,
  ): Promise<any> {
    return this.getCardOsAccessCardUpsmParamsUseCase.execute(
      getCardOsAccessCardUpsmParamsDto,
    );
  }
}
