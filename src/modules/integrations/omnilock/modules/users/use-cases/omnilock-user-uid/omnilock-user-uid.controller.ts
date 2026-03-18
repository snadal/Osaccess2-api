import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockUserUidDto,
  OmnilockUserUidResponseDto,
} from './omnilock-user-uid.dto';
import { OmnilockUserUidUseCase } from './omnilock-user-uid.use-case';

@SwaggerDecorator('Integrations - Omnilock - User')
@Controller()
export class OmnilockUserUidController {
  constructor(
    private readonly omnilockUserUidUseCase: OmnilockUserUidUseCase,
  ) {}

  @Get('integrations/omnilock/user/uid')
  @Version('1')
  async omnilockUserUid(
    @Query() omnilockUserUidDto: OmnilockUserUidDto,
  ): Promise<{ data: OmnilockUserUidResponseDto }> {
    return this.omnilockUserUidUseCase.execute(omnilockUserUidDto);
  }
}
