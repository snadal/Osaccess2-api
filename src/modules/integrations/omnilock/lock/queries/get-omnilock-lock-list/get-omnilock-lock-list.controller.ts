import { Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetOmnilockLockListDto } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-list/get-omnilock-lock-list.dto';
import { GetOmnilockLockListUseCase } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-list/get-omnilock-lock-list.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockLockListResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class GetOmnilockLockListController {
  constructor(
    private readonly getOmnilockLockListUseCase: GetOmnilockLockListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('integrations/omnilock/lock/list')
  @Version('1')
  async getLockList(
    @Query() getOmnilockLockListDto: GetOmnilockLockListDto,
  ): Promise<{ data: GetOmnilockLockListResponseData }> {
    return this.getOmnilockLockListUseCase.execute(getOmnilockLockListDto);
  }
}
