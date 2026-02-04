import { Controller, Get, Query, Version } from '@nestjs/common';
import { GetOmnilockLockDetailDto } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-detail/get-omnilock-lock-detail.dto';
import { GetOmnilockLockDetailUseCase } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-detail/get-omnilock-lock-detail.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockLockDetailResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class GetOmnilockLockDetailController {
  constructor(
    private readonly getOmnilockLockUseCase: GetOmnilockLockDetailUseCase,
  ) {}

  @Get('integrations/omnilock/lock/detail')
  @Version('1')
  async getLockDetail(
    @Query() getOmnilockLockDto: GetOmnilockLockDetailDto,
  ): Promise<{ data: GetOmnilockLockDetailResponseData }> {
    return this.getOmnilockLockUseCase.execute(getOmnilockLockDto);
  }
}
