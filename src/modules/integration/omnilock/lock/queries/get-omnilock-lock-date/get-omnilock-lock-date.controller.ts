import { Controller, Get, Query } from '@nestjs/common';
import { GetOmnilockLockDateUseCase } from './get-omnilock-lock-date.use-case';
import { GetOmnilockLockDateDto } from './get-omnilock-lock-date.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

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
  ): Promise<any> {
    return await this.getOmnilockLockDateUseCase.execute(
      getOmnilockLockDateDto,
    );
  }
}
