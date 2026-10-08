import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation, ApiSecurity } from '@nestjs/swagger';
import { EdgeOfflineSyncPayload } from 'src/modules/extensions/edge/shared/edge-offline-sync.types';
import { ApiKey } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { EdgeOfflineSyncDto } from './edge-offline-sync.dto';
import { EdgeOfflineSyncUseCase } from './edge-offline-sync.use-case';

@SwaggerDecorator('Extensions - Edge')
@Controller()
export class EdgeOfflineSyncController {
  constructor(
    private readonly edgeOfflineSyncUseCase: EdgeOfflineSyncUseCase,
  ) {}

  @ApiKey()
  @ApiSecurity('x-api-key')
  @Post('extensions/edge/offline-sync')
  @Version('1')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Preload signed card access for Edge offline check-in',
    description:
      'Auth: x-api-key or Bearer JWT, plus x-tenant-id. JSON root is hotelBase, spaces, infrastructure, tenant and accessByDate. Each lock is signed with the hotel check-in encoder. passcode is null.',
  })
  async offlineSync(
    @Body() dto: EdgeOfflineSyncDto,
  ): Promise<EdgeOfflineSyncPayload> {
    return await this.edgeOfflineSyncUseCase.execute(dto);
  }
}
