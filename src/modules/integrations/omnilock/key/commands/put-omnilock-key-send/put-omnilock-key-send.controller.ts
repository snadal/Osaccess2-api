import { Body, Controller, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

import {
  PutOmnilockKeySendDto,
  PutOmnilockKeySendResponseDto,
} from './put-omnilock-key-send.dto';
import { PutOmnilockKeySendUseCase } from './put-omnilock-key-send.use-case';

@SwaggerDecorator('Integrations - Omnilock - Key')
@Controller()
export class PutOmnilockKeySendController {
  constructor(
    private readonly putOmnilockKeySendUseCase: PutOmnilockKeySendUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/integrations/omnilock/key/send')
  async putOmnilockKeySend(
    @Body() putOmnilockKeySendDto: PutOmnilockKeySendDto,
  ): Promise<PutOmnilockKeySendResponseDto> {
    return await this.putOmnilockKeySendUseCase.execute(putOmnilockKeySendDto);
  }
}
