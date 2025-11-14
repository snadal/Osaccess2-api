import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Lock } from '../../entities/lock.entity';
import { GetLockListDto } from './get-lock-list.dto';
import { GetLockListUseCase } from './get-lock-list.user-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class GetLockListController {
  constructor(private readonly getLockListUseCase: GetLockListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('locks')
  @Version('1')
  @ApiOperation({
    summary: 'Get lock list',
  })
  async getLockList(
    @Query() getLockListDto: GetLockListDto,
  ): Promise<CommonListResponseDto<Lock>> {
    return await this.getLockListUseCase.execute(getLockListDto);
  }
}
