import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  UpkeyListOmnilockLocksDto,
  UpkeyListOmnilockLocksResponseDto,
} from './upkey-list-omnilock-locks.dto';
import { UpkeyListOmnilockLocksUseCase } from './upkey-list-omnilock-locks.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyListOmnilockLocksController {
  constructor(
    private readonly upkeyListOmnilockLocksUseCase: UpkeyListOmnilockLocksUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/omnilock/locks')
  @ApiOperation({
    summary: 'List Omnilock locks for Upkey',
    description:
      'Requires `x-tenant-id`, user JWT (`Authorization: Bearer`) or `x-api-key`, and Upkey integration `x-upkey-api-key`.',
  })
  async upkeyListOmnilockLocks(
    @Query() dto: UpkeyListOmnilockLocksDto,
  ): Promise<{ data: UpkeyListOmnilockLocksResponseDto }> {
    return this.upkeyListOmnilockLocksUseCase.execute(dto);
  }
}
