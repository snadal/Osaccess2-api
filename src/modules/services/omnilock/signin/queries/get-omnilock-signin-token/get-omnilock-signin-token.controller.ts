import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetOmnilockSigninTokenDto } from './get-omnilock-signin-token.dto';
import { GetOmnilockSigninTokenUseCase } from './get-omnilock-signin-token.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Services - Omnilock')
@Controller('services/omnilock/signin/token')
export class GetOmnilockSigninTokenController {
  constructor(
    private readonly getOmnilockSigninTokenUseCase: GetOmnilockSigninTokenUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getSigninToken(
    @Query() getOmnilockSigninTokenUseDto: GetOmnilockSigninTokenDto,
  ): Promise<any> {
    return this.getOmnilockSigninTokenUseCase.execute(
      getOmnilockSigninTokenUseDto,
    );
  }
}
