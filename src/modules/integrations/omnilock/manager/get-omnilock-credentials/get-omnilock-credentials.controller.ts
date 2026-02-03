import { Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetOmnilockCredentialsDto } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.dto';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockCredentialsResponseData } from '../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Manager')
@Controller()
export class GetOmnilockCredentialsController {
  constructor(
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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
