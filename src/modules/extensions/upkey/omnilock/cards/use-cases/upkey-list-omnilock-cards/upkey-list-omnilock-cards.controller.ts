import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  UpkeyListOmnilockCardsDto,
  UpkeyListOmnilockCardsResponseDto,
} from './upkey-list-omnilock-cards.dto';
import { UpkeyListOmnilockCardsUseCase } from './upkey-list-omnilock-cards.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyListOmnilockCardsController {
  constructor(
    private readonly upkeyListOmnilockCardsUseCase: UpkeyListOmnilockCardsUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/omnilock/cards')
  @ApiOperation({
    summary: 'List Omnilock IC cards for a lock',
    description:
      'Proxies Omnilock GET card/list. Requires `x-tenant-id`, user JWT or `x-api-key`, Upkey `x-upkey-api-key`; query `lockId`, optional pagination.',
  })
  async upkeyListOmnilockCards(
    @Query() dto: UpkeyListOmnilockCardsDto,
  ): Promise<{ data: UpkeyListOmnilockCardsResponseDto }> {
    return this.upkeyListOmnilockCardsUseCase.execute(dto);
  }
}
