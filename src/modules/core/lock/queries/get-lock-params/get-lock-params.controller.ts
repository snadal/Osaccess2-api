import { Controller, Get, Query } from '@nestjs/common';
import { GetLockParamsDto } from './get-lock-params.dto';
import { GetLockParamsUseCase } from './get-lock-params.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
