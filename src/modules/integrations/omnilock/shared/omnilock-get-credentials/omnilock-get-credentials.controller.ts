import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockGetCredentialsDto,
  OmnilockGetCredentialsResponseDto,
} from './omnilock-get-credentials.dto';
import { OmnilockGetCredentialsUseCase } from './omnilock-get-credentials.use-case';

@SwaggerDecorator('Integrations - Omnilock - Shared')
@Controller()
export class OmnilockGetCredentialsController {
  constructor(
    private readonly getOmnilockCredentialsUseCase: OmnilockGetCredentialsUseCase,
  ) {}

  @Get('integrations/omnilock/credentials')
  @Version('1')
  async getCredentials(
    @Query() getOmnilockCredentialsDto: OmnilockGetCredentialsDto,
  ): Promise<{ data: OmnilockGetCredentialsResponseDto }> {
    return this.getOmnilockCredentialsUseCase.execute(
      getOmnilockCredentialsDto,
    );
  }
}
