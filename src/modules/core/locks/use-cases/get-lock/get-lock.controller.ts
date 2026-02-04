import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Lock } from '../../entities/lock.entity';
import { GetLockDto } from './get-lock.dto';
import { GetLockUseCase } from './get-lock.use-case';

/**
 * Future mixed endpoint routes:
 * GET lock-slot/:lockSlotId/lock
 */

@SwaggerDecorator('Core - Locks')
@Controller()
export class GetLockController {
  constructor(private readonly getLockUseCase: GetLockUseCase) {}

  @Get('locks/externalId/:externalId')
  @Version('1')
  @ApiOperation({
    summary: 'Get lock by external ID',
  })
  async getLockByExternalId(
    @Param('externalId') externalId: number,
    @Query() getLockDto: GetLockDto,
  ): Promise<CommonSingleResponseDto<Lock>> {
    getLockDto.externalId = externalId;
    return await this.getLockUseCase.execute(getLockDto);
  }

  @Get('locks/:id')
  @Version('1')
  @ApiOperation({ summary: 'Get lock by ID' })
  async getLockById(
    @Param('id') id: number,
    @Query() getLockDto: GetLockDto,
  ): Promise<CommonSingleResponseDto<Lock>> {
    getLockDto.id = id;
    return await this.getLockUseCase.execute(getLockDto);
  }
}
