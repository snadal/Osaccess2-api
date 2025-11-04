import { Body, Controller, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

import { PutOmnilockGatewayRenameResponseData } from '../../../common/omnilock-build-response';
import { PutOmnilockGatewayRenameDto } from './put-omnilock-gateway-rename.dto';
import { PutOmnilockGatewayRenameUseCase } from './put-omnilock-gateway-rename.use-case';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class PutOmnilockGatewayRenameController {
  constructor(
    private readonly putOmnilockGatewayRenameUseCase: PutOmnilockGatewayRenameUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/integrations/omnilock/gateway/rename')
  async putOmnilockGatewayRename(
    @Body() putOmnilockGatewayRenameDto: PutOmnilockGatewayRenameDto,
  ): Promise<{ data: PutOmnilockGatewayRenameResponseData }> {
    return await this.putOmnilockGatewayRenameUseCase.execute(
      putOmnilockGatewayRenameDto,
    );
  }
}
