import { Body, Controller, Put, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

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

  @Put('integrations/omnilock/key/send')
  @Version('1')
  async putOmnilockKeySend(
    @Body() putOmnilockKeySendDto: PutOmnilockKeySendDto,
  ): Promise<PutOmnilockKeySendResponseDto> {
    return await this.putOmnilockKeySendUseCase.execute(putOmnilockKeySendDto);
  }
}
