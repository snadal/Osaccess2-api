import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetOmnilockSigninTokenDto } from './get-omnilock-signin-token.dto';
import { GetOmnilockSigninTokenUseCase } from './get-omnilock-signin-token.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Services - Omnilock - Signin')
@Controller('services/omnilock/signin/token')
export class GetOmnilockSigninTokenController {
  constructor(
    private readonly getOmnilockSigninTokenUseCase: GetOmnilockSigninTokenUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get()
  async getSigninToken(
    @Query() getOmnilockSigninTokenUseDto: GetOmnilockSigninTokenDto,
  ): Promise<any> {
    return this.getOmnilockSigninTokenUseCase.execute(
      getOmnilockSigninTokenUseDto,
    );
  }
}
