import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { GetOmnilockSigninTokenDto } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.dto';
import { GetOmnilockSigninTokenUseCase } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockSigninTokenResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Signin')
@Controller()
export class GetOmnilockSigninTokenController {
  constructor(
    private readonly getOmnilockSigninTokenUseCase: GetOmnilockSigninTokenUseCase,
  ) {}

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
