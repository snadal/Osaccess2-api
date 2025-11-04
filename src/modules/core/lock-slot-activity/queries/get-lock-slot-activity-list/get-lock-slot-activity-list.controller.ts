import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetLockSlotActivityListDto } from 'src/modules/core/lock-slot-activity/queries/get-lock-slot-activity-list/get-lock-slot-activity-list.dto';
import { GetLockSlotActivityListUseCase } from 'src/modules/core/lock-slot-activity/queries/get-lock-slot-activity-list/get-lock-slot-activity-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

// In the future add GET key/:key/lock-activity
// In the future add GET space/:space/lock-activity

@SwaggerDecorator('Core - LockSlotActivity')
@Controller()
export class GetLockSlotActivityListController {
  constructor(
    private readonly getLockSlotActivityListUseCase: GetLockSlotActivityListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/lock-slot-activity')
  async getLockSlotActivityList(
    @Query() getLockSlotActivityListDto: GetLockSlotActivityListDto,
  ): Promise<any> {
    return await this.getLockSlotActivityListUseCase.execute(
      getLockSlotActivityListDto,
    );
  }
}
