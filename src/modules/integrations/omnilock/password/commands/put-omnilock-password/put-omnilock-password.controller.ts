import { Body, Controller, Put, Version } from '@nestjs/common';
import { PutOmnilockPasswordDto } from 'src/modules/integrations/omnilock/password/commands/put-omnilock-password/put-omnilock-password.dto';
import { PutOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/commands/put-omnilock-password/put-omnilock-password.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PutOmnilockPasswordResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Password')
@Controller()
export class PutOmnilockPasswordController {
  constructor(
    private readonly putOmnilockPasswordUseCase: PutOmnilockPasswordUseCase,
  ) {}

  @Put('integrations/omnilock/password')
  @Version('1')
  async putOmnilockPassword(
    @Body() putOmnilockPasswordDto: PutOmnilockPasswordDto,
  ): Promise<{ data: PutOmnilockPasswordResponseData }> {
    return await this.putOmnilockPasswordUseCase.execute(
      putOmnilockPasswordDto,
    );
  }
}
