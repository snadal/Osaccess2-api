import { Controller, Get, Query, Version } from '@nestjs/common';
import { GetOmnilockCredentialsDto } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.dto';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockCredentialsResponseData } from '../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Manager')
@Controller()
export class GetOmnilockCredentialsController {
  constructor(
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
  ) {}

  @Get('integrations/omnilock/credentials')
  @Version('1')
  async getCredentials(
    @Query() getOmnilockCredentialsDto: GetOmnilockCredentialsDto,
  ): Promise<{ data: GetOmnilockCredentialsResponseData }> {
    return this.getOmnilockCredentialsUseCase.execute(
      getOmnilockCredentialsDto,
    );
  }
}
