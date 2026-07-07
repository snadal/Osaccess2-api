import { Body, Controller, Delete, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import {
  UpkeyDeleteOmnilockCardDto,
  UpkeyDeleteOmnilockCardResponseDto,
} from './upkey-delete-omnilock-card.dto';
import { UpkeyDeleteOmnilockCardUseCase } from './upkey-delete-omnilock-card.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyDeleteOmnilockCardController {
  constructor(
    private readonly upkeyDeleteOmnilockCardUseCase: UpkeyDeleteOmnilockCardUseCase,
  ) {}

  @Version('1')
  @Delete('extensions/upkey/omnilock/cards')
  @ApiOperation({
    summary: 'Delete an Omnilock IC card',
    description:
      'Proxies Omnilock DELETE card/delete. Body: `lockId`, `card`, optional `type`. Requires `x-tenant-id`, user JWT or `x-api-key`, and Upkey `x-upkey-api-key`.',
  })
  async upkeyDeleteOmnilockCard(
    @Body() dto: UpkeyDeleteOmnilockCardDto,
  ): Promise<CommonSingleResponseDto<UpkeyDeleteOmnilockCardResponseDto>> {
    return this.upkeyDeleteOmnilockCardUseCase.execute(dto);
  }
}
