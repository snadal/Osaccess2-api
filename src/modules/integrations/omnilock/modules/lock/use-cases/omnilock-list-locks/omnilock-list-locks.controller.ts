import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { GetOmnilockLockListResponseData } from 'src/modules/integrations/omnilock/shared/omnilock-build-response';
import { OmnilockListLocksDto } from './omnilock-list-locks.dto';
import { OmnilockListLocksUseCase } from './omnilock-list-locks.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class OmnilockListLocksController {
  constructor(
    private readonly omnilockListLocksUseCase: OmnilockListLocksUseCase,
  ) {}

  @Get('integrations/omnilock/lock/list')
  @Version('1')
  async omnilockListLocks(
    @Query() omnilockListLocksDto: OmnilockListLocksDto,
  ): Promise<{ data: GetOmnilockLockListResponseData }> {
    return this.omnilockListLocksUseCase.execute(omnilockListLocksDto);
  }
}
