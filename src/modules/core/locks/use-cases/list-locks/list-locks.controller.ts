import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Lock } from '../../entities/lock.entity';
import { ListLocksDto } from './list-locks.dto';
import { ListLocksUseCase } from './list-locks.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class ListLocksController {
  constructor(private readonly listLocksUseCase: ListLocksUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('locks')
  @Version('1')
  @ApiOperation({
    summary: 'Get lock list',
  })
  async listLocks(
    @Query() listLocksDto: ListLocksDto,
  ): Promise<CommonListResponseDto<Lock>> {
    return await this.listLocksUseCase.execute(listLocksDto);
  }
}
