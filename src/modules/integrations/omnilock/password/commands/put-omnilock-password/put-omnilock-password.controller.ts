import { Body, Controller, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { PutOmnilockPasswordDto } from 'src/modules/integrations/omnilock/password/commands/put-omnilock-password/put-omnilock-password.dto';
import { PutOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/commands/put-omnilock-password/put-omnilock-password.use-case';

import { PutOmnilockPasswordResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Password')
@Controller()
export class PutOmnilockPasswordController {
  constructor(
    private readonly putOmnilockPasswordUseCase: PutOmnilockPasswordUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/integrations/omnilock/password')
  async putOmnilockPassword(
    @Body() putOmnilockPasswordDto: PutOmnilockPasswordDto,
  ): Promise<{ data: PutOmnilockPasswordResponseData }> {
    return await this.putOmnilockPasswordUseCase.execute(
      putOmnilockPasswordDto,
    );
  }
}
