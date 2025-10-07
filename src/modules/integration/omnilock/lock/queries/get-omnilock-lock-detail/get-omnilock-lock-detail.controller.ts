import { Controller, Get, Query } from '@nestjs/common';
import { GetOmnilockLockDetailDto } from './get-omnilock-lock-detail.dto';
import { GetOmnilockLockDetailUseCase } from './get-omnilock-lock-detail.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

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
  ): Promise<any> {
    return this.getOmnilockLockUseCase.execute(getOmnilockLockDto);
  }
}
