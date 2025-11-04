import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetLockSlotListByInfrastructureDto } from 'src/modules/core/lock-slot/queries/get-lock-slot-list-by-infrastructure/get-lock-slot-list-by-infrastructure.dto';
import { GetLockSlotListByInfrastructureUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot-list-by-infrastructure/get-lock-slot-list-by-infrastructure.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

// En el futuro, sera absorvido por get-lock-slot-list.

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class GetLockSlotListByInfrastructureController {
  constructor(
    private readonly getLockSlotListByInfrastructureUseCase: GetLockSlotListByInfrastructureUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/lock-slots/infrastructure')
  async getLockSlotList(
    @Query()
    getLockSlotListByInfrastructureDto: GetLockSlotListByInfrastructureDto,
  ): Promise<any> {
    return await this.getLockSlotListByInfrastructureUseCase.execute(
      getLockSlotListByInfrastructureDto,
    );
  }
}
