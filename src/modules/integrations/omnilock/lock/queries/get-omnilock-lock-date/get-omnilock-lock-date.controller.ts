import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetOmnilockLockDateDto } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-date/get-omnilock-lock-date.dto';
import { GetOmnilockLockDateUseCase } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-date/get-omnilock-lock-date.use-case';

import { GetOmnilockLockDateResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class GetOmnilockLockDateController {
  constructor(
    private readonly getOmnilockLockDateUseCase: GetOmnilockLockDateUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/integrations/omnilock/lock/date')
  async getOmnilockLockDate(
    @Query()
    getOmnilockLockDateDto: GetOmnilockLockDateDto,
  ): Promise<{ data: GetOmnilockLockDateResponseData }> {
    return await this.getOmnilockLockDateUseCase.execute(
      getOmnilockLockDateDto,
    );
  }
}
