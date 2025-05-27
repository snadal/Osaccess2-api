import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetLockDto } from './get-lock.dto';
import { GetLockUseCase } from './get-lock.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

/**
 * Future mixed endpoint routes:
 * GET lock-slot/:lockSlotId/lock
 */

@SwaggerDecorator('Core - Locks')
@Controller()
export class GetLockController {
  constructor(private readonly getLockUseCase: GetLockUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get('locks/externalId/:externalId')
  async getLockByEmail(
    @Param('externalId') externalId: number,
    @Query() getLockDto: GetLockDto,
  ): Promise<any> {
    getLockDto.externalId = externalId;
    return await this.getLockUseCase.execute(getLockDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('locks/:id')
  async getLockById(
    @Param('id') id: number,
    @Query() getLockDto: GetLockDto,
  ): Promise<any> {
    getLockDto.id = id;
    return await this.getLockUseCase.execute(getLockDto);
  }
}
