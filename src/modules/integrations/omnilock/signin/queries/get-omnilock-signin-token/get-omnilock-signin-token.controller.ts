import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetOmnilockSigninTokenDto } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.dto';
import { GetOmnilockSigninTokenUseCase } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockSigninTokenResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Signin')
@Controller()
export class GetOmnilockSigninTokenController {
  constructor(
    private readonly getOmnilockSigninTokenUseCase: GetOmnilockSigninTokenUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('integrations/omnilock/signin/token')
  @Version('1')
  @ApiOperation({
    summary: 'Get Omnilock signin token',
  })
  async getSigninToken(
    @Query() getOmnilockSigninTokenUseDto: GetOmnilockSigninTokenDto,
  ): Promise<GetOmnilockSigninTokenResponseData> {
    return this.getOmnilockSigninTokenUseCase.execute(
      getOmnilockSigninTokenUseDto,
    );
  }
}
