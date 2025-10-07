import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { GetCardOsAccessCardUpsmParamsUseCase } from './get-cardupsm-params.use-case';
import { GetCardOsAccessCardUpsmParamsDto } from './get-cardupsm-params.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
  ) {
    return this.getCardOsAccessCardUpsmParamsUseCase.execute(
      getCardOsAccessCardUpsmParamsDto,
    );
  }
}
