import { Controller, Get, Param, Query } from '@nestjs/common';

import { GetOmnilockLockDateUseCase } from './get-omnilock-lock-date.use-case';
import { GetOmnilockLockDateDto } from './get-omnilock-lock-date.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

@SwaggerDecorator('Service - Omnilock')
@Controller('services/omnilock/lock/date')
export class GetOmnilockLockDateController {
  constructor(
    private readonly getOmnilockLockDateUseCase: GetOmnilockLockDateUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get()
  async getOmnilockLockDate(
    @Query()
    getOmnilockLockDateDto: GetOmnilockLockDateDto,
  ): Promise<any> {
    return await this.getOmnilockLockDateUseCase.execute(
      getOmnilockLockDateDto,
    );
  }
}
