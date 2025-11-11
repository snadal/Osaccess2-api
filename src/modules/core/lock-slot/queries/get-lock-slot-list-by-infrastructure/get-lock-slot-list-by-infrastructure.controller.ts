import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { LockSlot } from '../../entities/lock-slot.entity';
import { GetLockSlotListByInfrastructureDto } from './get-lock-slot-list-by-infrastructure.dto';
import { GetLockSlotListByInfrastructureUseCase } from './get-lock-slot-list-by-infrastructure.use-case';

// En el futuro, sera absorvido por get-lock-slot-list.

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class GetLockSlotListByInfrastructureController {
  constructor(
    private readonly getLockSlotListByInfrastructureUseCase: GetLockSlotListByInfrastructureUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('lock-slots/infrastructure')
  @Version('1')
  @ApiOperation({
    summary: 'Get lock slot list by infrastructure',
  })
  async getLockSlotList(
    @Query()
    getLockSlotListByInfrastructureDto: GetLockSlotListByInfrastructureDto,
  ): Promise<CommonListResponseDto<LockSlot>> {
    return await this.getLockSlotListByInfrastructureUseCase.execute(
      getLockSlotListByInfrastructureDto,
    );
  }
}
