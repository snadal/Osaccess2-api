import { Controller, Get, Param, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetLockDto } from 'src/modules/core/lock/queries/get-lock/get-lock.dto';
import { GetLockUseCase } from 'src/modules/core/lock/queries/get-lock/get-lock.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

/**
 * Future mixed endpoint routes:
 * GET lock-slot/:lockSlotId/lock
 */

@SwaggerDecorator('Core - Locks')
@Controller()
export class GetLockController {
  constructor(private readonly getLockUseCase: GetLockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/locks/externalId/:externalId')
  async getLockByEmail(
    @Param('externalId') externalId: number,
    @Query() getLockDto: GetLockDto,
  ): Promise<any> {
    getLockDto.externalId = externalId;
    return await this.getLockUseCase.execute(getLockDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/locks/:id')
  async getLockById(
    @Param('id') id: number,
    @Query() getLockDto: GetLockDto,
  ): Promise<any> {
    getLockDto.id = id;
    return await this.getLockUseCase.execute(getLockDto);
  }
}
