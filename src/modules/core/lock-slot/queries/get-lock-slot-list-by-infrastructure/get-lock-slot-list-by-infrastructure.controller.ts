import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetLockSlotListByInfrastructureDto } from './get-lock-slot-list-by-infrastructure.dto';
import { GetLockSlotListByInfrastructureUseCase } from './get-lock-slot-list-by-infrastructure.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { API_USER_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';

// Rename class o refactor endpoint to get-lock-slot-list-by-infrastructure.

@ApiTags('Core - LockSlots')
@Controller('lock-slots/infrastructure')
export class GetLockSlotListByInfrastructureController {
  constructor(
    private readonly getLockSlotListByInfrastructureUseCase: GetLockSlotListByInfrastructureUseCase,
  ) {}

  @Roles(API_USER_ROLE_ENUM.ANY)
  @Get()
  async getLockSlotList(
    @Query()
    getLockSlotListByInfrastructureDto: GetLockSlotListByInfrastructureDto,
  ): Promise<any> {
    return await this.getLockSlotListByInfrastructureUseCase.execute(
      getLockSlotListByInfrastructureDto,
    );
  }
}
