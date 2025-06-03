import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { GetLockListDto } from './get-lock-list.dto';
import { GetLockListUseCase } from './get-lock-list.user-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Locks')
@Controller('locks')
export class GetLockListController {
  constructor(private readonly getLockListUseCase: GetLockListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get()
  async getLockList(@Query() getLockListDto: GetLockListDto): Promise<any> {
    return await this.getLockListUseCase.execute(getLockListDto);
  }
}
