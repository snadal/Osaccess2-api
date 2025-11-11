import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { LockSlot } from '../../entities/lock-slot.entity';
import { GetLockSlotListDto } from './get-lock-slot-list.dto';
import { GetLockSlotListUseCase } from './get-lock-slot-list.use-case';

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
  @Version('1')
  @ApiOperation({
    summary: 'Get lock slot list',
  })
  async getLockSlotList(
    @Query() getLockSlotListDto: GetLockSlotListDto,
  ): Promise<CommonListResponseDto<LockSlot>> {
    return this.getLockSlotListUseCase.execute(getLockSlotListDto);
  }
}
