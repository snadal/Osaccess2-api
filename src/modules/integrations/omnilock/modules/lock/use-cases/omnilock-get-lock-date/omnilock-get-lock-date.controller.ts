import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import {
  OmnilockGetLockDateDto,
  OmnilockGetLockDateResponseData,
} from './omnilock-get-lock-date.dto';
import { OmnilockGetLockDateUseCase } from './omnilock-get-lock-date.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class OmnilockGetLockDateController {
  constructor(
    private readonly omnilockGetLockDateUseCase: OmnilockGetLockDateUseCase,
  ) {}

  @Get('integrations/omnilock/lock/date')
  @Version('1')
  async omnilockGetLockDate(
    @Query() omnilockGetLockDateDto: OmnilockGetLockDateDto,
  ): Promise<{ data: OmnilockGetLockDateResponseData }> {
    return await this.omnilockGetLockDateUseCase.execute(
      omnilockGetLockDateDto,
    );
  }
}
