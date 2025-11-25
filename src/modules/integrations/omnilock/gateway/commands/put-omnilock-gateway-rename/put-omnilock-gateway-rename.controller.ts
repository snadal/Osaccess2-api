import { Body, Controller, Put, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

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
  @Put('integrations/omnilock/gateway/rename')
  @Version('1')
  async putOmnilockGatewayRename(
    @Body() putOmnilockGatewayRenameDto: PutOmnilockGatewayRenameDto,
  ): Promise<{ data: PutOmnilockGatewayRenameResponseData }> {
    return await this.putOmnilockGatewayRenameUseCase.execute(
      putOmnilockGatewayRenameDto,
    );
  }
}
