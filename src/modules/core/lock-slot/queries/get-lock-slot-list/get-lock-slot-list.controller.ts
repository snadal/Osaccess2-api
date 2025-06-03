import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { GetLockSlotListDto } from './get-lock-slot-list.dto';
import { GetLockSlotListUseCase } from './get-lock-slot-list.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

/**
 * Future mixed endpoint routes:
 * GET sub-space/:subSpaceId/lock-slots
 */

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class GetLockSlotListController {
  constructor(
    private readonly getLockSlotListUseCase: GetLockSlotListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('lock-slots')
  async getLockSlotList(@Query() getLockSlotListDto: GetLockSlotListDto) {
    return this.getLockSlotListUseCase.execute(getLockSlotListDto);
  }
}
