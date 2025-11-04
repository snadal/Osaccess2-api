import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetOmnilockLockDetailDto } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-detail/get-omnilock-lock-detail.dto';
import { GetOmnilockLockDetailUseCase } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-detail/get-omnilock-lock-detail.use-case';

import { GetOmnilockLockDetailResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class GetOmnilockLockDetailController {
  constructor(
    private readonly getOmnilockLockUseCase: GetOmnilockLockDetailUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/integrations/omnilock/lock/detail')
  async getLockDetail(
    @Query() getOmnilockLockDto: GetOmnilockLockDetailDto,
  ): Promise<{ data: GetOmnilockLockDetailResponseData }> {
    return this.getOmnilockLockUseCase.execute(getOmnilockLockDto);
  }
}
