import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetLockParamsDto } from 'src/modules/core/lock/queries/get-lock-params/get-lock-params.dto';
import { GetLockParamsUseCase } from 'src/modules/core/lock/queries/get-lock-params/get-lock-params.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Locks')
@Controller()
export class GetLockParamsController {
  constructor(private readonly getLockParamsUseCase: GetLockParamsUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/locks/params')
  async getLockParams(
    @Query() getLockParamsDto: GetLockParamsDto,
  ): Promise<any> {
    return await this.getLockParamsUseCase.execute(getLockParamsDto);
  }
}
