import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetLockSlotListByInfrastructureDto } from './get-lock-slot-list-by-infrastructure.dto';
import { GetLockSlotListByInfrastructureUseCase } from './get-lock-slot-list-by-infrastructure.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

// Rename class o refactor endpoint to get-lock-slot-list-by-infrastructure.

@SwaggerDecorator('Core - LockSlots')
@Controller('lock-slots/infrastructure')
export class GetLockSlotListByInfrastructureController {
  constructor(
    private readonly getLockSlotListByInfrastructureUseCase: GetLockSlotListByInfrastructureUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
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
