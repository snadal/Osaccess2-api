import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetOmnilockLockListDto } from './get-omnilock-lock-list.dto';
import { GetOmnilockLockListUseCase } from './get-omnilock-lock-list.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Services - Omnilock - Lock')
@Controller('services/omnilock/lock/list')
export class GetOmnilockLockListController {
  constructor(
    private readonly getOmnilockLockListUseCase: GetOmnilockLockListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get()
  async getLockList(
    @Query() getOmnilockLockListDto: GetOmnilockLockListDto,
  ): Promise<any> {
    return this.getOmnilockLockListUseCase.execute(getOmnilockLockListDto);
  }
}
