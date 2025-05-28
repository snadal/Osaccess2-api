import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { API_USER_ROLE_ENUM } from 'src/lib/constants/enum.constant';

import { GetLockListDto } from './get-lock-list.dto';
import { GetLockUseCase } from '../get-lock/get-lock.use-case';
import { GetLockListUseCase } from './get-lock-list.user-case';

@Controller('locks')
export class GetLockListController {
  constructor(private readonly getLockListUseCase: GetLockListUseCase) {}

  @Roles(API_USER_ROLE_ENUM.ANY)
  @Get()
  async getLockList(@Query() getLockListDto: GetLockListDto): Promise<any> {
    return await this.getLockListUseCase.execute(getLockListDto);
  }
}
