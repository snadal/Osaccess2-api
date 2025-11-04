import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetOmnilockSigninTokenDto } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.dto';
import { GetOmnilockSigninTokenUseCase } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.use-case';

import { GetOmnilockSigninTokenResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Signin')
@Controller()
export class GetOmnilockSigninTokenController {
  constructor(
    private readonly getOmnilockSigninTokenUseCase: GetOmnilockSigninTokenUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/integrations/omnilock/signin/token')
  async getSigninToken(
    @Query() getOmnilockSigninTokenUseDto: GetOmnilockSigninTokenDto,
  ): Promise<GetOmnilockSigninTokenResponseData> {
    return this.getOmnilockSigninTokenUseCase.execute(
      getOmnilockSigninTokenUseDto,
    );
  }
}
