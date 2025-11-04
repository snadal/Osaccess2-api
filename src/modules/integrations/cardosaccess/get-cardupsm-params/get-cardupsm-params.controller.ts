import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetCardOsAccessCardUpsmParamsDto } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.dto';
import { GetCardOsAccessCardUpsmParamsUseCase } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.use-case';

@SwaggerDecorator('Integrations - CardOSAccess - Card')
@Controller()
export class GetCardOsAccessCardUpsmParamsController {
  constructor(
    private readonly getCardOsAccessCardUpsmParamsUseCase: GetCardOsAccessCardUpsmParamsUseCase,
  ) {}

  @Get('v1/integrations/cardosaccess/cardupsm-params')
  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  async getCardUpsmParams(
    @Query() getCardOsAccessCardUpsmParamsDto: GetCardOsAccessCardUpsmParamsDto,
  ): Promise<any> {
    return this.getCardOsAccessCardUpsmParamsUseCase.execute(
      getCardOsAccessCardUpsmParamsDto,
    );
  }
}
