import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation, ApiSecurity } from '@nestjs/swagger';
import { ApiKey } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  EdgeOfflineReconciliationDto,
  EdgeOfflineReconciliationResult,
} from './edge-offline-reconciliation.dto';
import { EdgeOfflineReconciliationUseCase } from './edge-offline-reconciliation.use-case';

@SwaggerDecorator('Extensions - Edge')
@Controller()
export class EdgeOfflineReconciliationController {
  constructor(
    private readonly edgeOfflineReconciliationUseCase: EdgeOfflineReconciliationUseCase,
  ) {}

  @ApiKey()
  @ApiSecurity('x-api-key')
  @Post('extensions/edge/offline-reconciliation')
  @Version('1')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Record stays created while Edge was offline',
    description:
      'Auth: x-api-key or Bearer JWT, plus x-tenant-id. Records offline stays. Card events store the physical uid. A 422 stops the rest of the batch. processed counts only new stays.',
  })
  async offlineReconciliation(
    @Body() dto: EdgeOfflineReconciliationDto,
  ): Promise<EdgeOfflineReconciliationResult> {
    return await this.edgeOfflineReconciliationUseCase.execute(dto);
  }
}
