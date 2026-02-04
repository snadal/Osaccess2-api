import { Controller, Get, Query, Version } from '@nestjs/common';
import { GetOmnilockLockListDto } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-list/get-omnilock-lock-list.dto';
import { GetOmnilockLockListUseCase } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-list/get-omnilock-lock-list.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockLockListResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class GetOmnilockLockListController {
  constructor(
    private readonly getOmnilockLockListUseCase: GetOmnilockLockListUseCase,
  ) {}

  @Get('integrations/omnilock/lock/list')
  @Version('1')
  async getLockList(
    @Query() getOmnilockLockListDto: GetOmnilockLockListDto,
  ): Promise<{ data: GetOmnilockLockListResponseData }> {
    return this.getOmnilockLockListUseCase.execute(getOmnilockLockListDto);
  }
}
