import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetOmnilockCredentialsDto } from './get-omnilock-credentials.dto';
import { GetOmnilockCredentialsUseCase } from './get-omnilock-credentials.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Services - Omnilock')
@Controller('services/omnilock/credentials')
export class GetOmnilockCredentialsController {
  constructor(
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getCredentials(
    @Query() getOmnilockCredentialsDto: GetOmnilockCredentialsDto,
  ): Promise<any> {
    return this.getOmnilockCredentialsUseCase.execute(
      getOmnilockCredentialsDto,
    );
  }
}
