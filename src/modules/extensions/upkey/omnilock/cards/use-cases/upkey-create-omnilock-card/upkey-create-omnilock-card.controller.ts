import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import {
  UpkeyCreateOmnilockCardDto,
  UpkeyCreateOmnilockCardResponseDto,
} from './upkey-create-omnilock-card.dto';
import { UpkeyCreateOmnilockCardUseCase } from './upkey-create-omnilock-card.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyCreateOmnilockCardController {
  constructor(
    private readonly upkeyCreateOmnilockCardUseCase: UpkeyCreateOmnilockCardUseCase,
  ) {}

  @Version('1')
  @Post('extensions/upkey/omnilock/cards')
  @ApiOperation({
    summary: 'Create an Omnilock IC card',
    description:
      'Proxies Omnilock POST card/add. Requires `x-tenant-id`, user JWT or `x-api-key`, and Upkey `x-upkey-api-key`.',
  })
  async upkeyCreateOmnilockCard(
    @Body() dto: UpkeyCreateOmnilockCardDto,
  ): Promise<CommonSingleResponseDto<UpkeyCreateOmnilockCardResponseDto>> {
    return this.upkeyCreateOmnilockCardUseCase.execute(dto);
  }
}
