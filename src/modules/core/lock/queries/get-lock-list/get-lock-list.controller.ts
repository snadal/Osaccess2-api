import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetLockListDto } from 'src/modules/core/lock/queries/get-lock-list/get-lock-list.dto';
import { GetLockListUseCase } from 'src/modules/core/lock/queries/get-lock-list/get-lock-list.user-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Locks')
@Controller()
export class GetLockListController {
  constructor(private readonly getLockListUseCase: GetLockListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/locks')
  async getLockList(@Query() getLockListDto: GetLockListDto): Promise<any> {
    return await this.getLockListUseCase.execute(getLockListDto);
  }
}
