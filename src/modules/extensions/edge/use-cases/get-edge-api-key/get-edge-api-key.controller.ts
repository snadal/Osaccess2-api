import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import {
  EdgeApiKeyPayload,
  GetEdgeApiKeyUseCase,
} from './get-edge-api-key.use-case';

@SwaggerDecorator('Extensions - Edge')
@Controller()
export class GetEdgeApiKeyController {
  constructor(private readonly getEdgeApiKeyUseCase: GetEdgeApiKeyUseCase) {}

  @Get('extensions/edge/api-key')
  @Version('1')
  @ApiOperation({
    summary: 'Get or create the Edge API key for the current IAM user',
    description:
      'Requires Bearer JWT and `x-tenant-id`. Returns `{ apiKey }` in the same shape Edge already expects from OSAccess1.',
  })
  async getEdgeApiKey(): Promise<CommonSingleResponseDto<EdgeApiKeyPayload>> {
    return await this.getEdgeApiKeyUseCase.execute();
  }
}
