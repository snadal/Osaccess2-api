import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetMethodListUseCase } from './get-method-list.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { API_USER_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { GetMethodListDto } from './get-method-list.dto';

@Controller()
export class GetMethodListController {
  constructor(private readonly getMethodListUseCase: GetMethodListUseCase) {}

  @Roles(API_USER_ROLE_ENUM.ANY)
  @Get('methods')
  async getMethodList(
    @Query() getMethodListDto: GetMethodListDto,
  ): Promise<any> {
    return await this.getMethodListUseCase.execute(getMethodListDto);
  }
}
