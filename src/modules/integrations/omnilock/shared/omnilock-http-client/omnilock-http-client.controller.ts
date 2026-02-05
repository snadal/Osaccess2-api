import { Body, Controller, Post, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { OmnilockHttpClientDto } from './omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from './omnilock-http-client.use-case';

@SwaggerDecorator('Integrations - Omnilock - Shared')
@Controller()
export class OmnilockHttpClientController {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  @Post('integrations/omnilock/http-client')
  @Version('1')
  async executeRequest(
    @Body() omnilockHttpClientDto: OmnilockHttpClientDto,
  ): Promise<{ data: any }> {
    return this.omnilockHttpClientUseCase.execute(omnilockHttpClientDto);
  }
}
