import { Controller, Get, Query } from '@nestjs/common';
import { GetOmnilockLockListDto } from './get-omnilock-lock-list.dto';
import { GetOmnilockLockListUseCase } from './get-omnilock-lock-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
  ): Promise<any> {
    return this.getOmnilockLockListUseCase.execute(getOmnilockLockListDto);
  }
}
