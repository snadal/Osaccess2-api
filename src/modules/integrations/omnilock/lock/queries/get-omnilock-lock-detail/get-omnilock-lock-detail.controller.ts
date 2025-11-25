import { Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetOmnilockLockDetailDto } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-detail/get-omnilock-lock-detail.dto';
import { GetOmnilockLockDetailUseCase } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-detail/get-omnilock-lock-detail.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockLockDetailResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class GetOmnilockLockDetailController {
  constructor(
    private readonly getOmnilockLockUseCase: GetOmnilockLockDetailUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('integrations/omnilock/lock/detail')
  @Version('1')
  async getLockDetail(
    @Query() getOmnilockLockDto: GetOmnilockLockDetailDto,
  ): Promise<{ data: GetOmnilockLockDetailResponseData }> {
    return this.getOmnilockLockUseCase.execute(getOmnilockLockDto);
  }
}
