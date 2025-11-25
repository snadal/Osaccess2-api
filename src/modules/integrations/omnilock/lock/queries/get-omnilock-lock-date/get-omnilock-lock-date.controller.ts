import { Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetOmnilockLockDateDto } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-date/get-omnilock-lock-date.dto';
import { GetOmnilockLockDateUseCase } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-date/get-omnilock-lock-date.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockLockDateResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class GetOmnilockLockDateController {
  constructor(
    private readonly getOmnilockLockDateUseCase: GetOmnilockLockDateUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('integrations/omnilock/lock/date')
  @Version('1')
  async getOmnilockLockDate(
    @Query()
    getOmnilockLockDateDto: GetOmnilockLockDateDto,
  ): Promise<{ data: GetOmnilockLockDateResponseData }> {
    return await this.getOmnilockLockDateUseCase.execute(
      getOmnilockLockDateDto,
    );
  }
}
