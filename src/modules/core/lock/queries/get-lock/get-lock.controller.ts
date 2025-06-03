import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetLockDto } from './get-lock.dto';
import { GetLockUseCase } from './get-lock.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

/**
 * Future mixed endpoint routes:
 * GET lock-slot/:lockSlotId/lock
 */

@SwaggerDecorator('Core - Locks')
@Controller()
export class GetLockController {
  constructor(private readonly getLockUseCase: GetLockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('locks/externalId/:externalId')
  async getLockByEmail(
    @Param('externalId') externalId: number,
    @Query() getLockDto: GetLockDto,
  ): Promise<any> {
    getLockDto.externalId = externalId;
    return await this.getLockUseCase.execute(getLockDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('locks/:id')
  async getLockById(
    @Param('id') id: number,
    @Query() getLockDto: GetLockDto,
  ): Promise<any> {
    getLockDto.id = id;
    return await this.getLockUseCase.execute(getLockDto);
  }
}
