import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetLockSlotListDto } from 'src/modules/core/lock-slot/queries/get-lock-slot-list/get-lock-slot-list.dto';
import { GetLockSlotListUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot-list/get-lock-slot-list.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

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
  @Get('v1/lock-slots')
  async getLockSlotList(
    @Query() getLockSlotListDto: GetLockSlotListDto,
  ): Promise<any> {
    return this.getLockSlotListUseCase.execute(getLockSlotListDto);
  }
}
