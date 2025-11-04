import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetOmnilockLockListDto } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-list/get-omnilock-lock-list.dto';
import { GetOmnilockLockListUseCase } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-list/get-omnilock-lock-list.use-case';

import { GetOmnilockLockListResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class GetOmnilockLockListController {
  constructor(
    private readonly getOmnilockLockListUseCase: GetOmnilockLockListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/integrations/omnilock/lock/list')
  async getLockList(
    @Query() getOmnilockLockListDto: GetOmnilockLockListDto,
  ): Promise<{ data: GetOmnilockLockListResponseData }> {
    return this.getOmnilockLockListUseCase.execute(getOmnilockLockListDto);
  }
}
