import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetMethodListUseCase } from './get-method-list.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetMethodListDto } from './get-method-list.dto';

@Controller()
export class GetMethodListController {
  constructor(private readonly getMethodListUseCase: GetMethodListUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get('methods')
  async getMethodList(
    @Query() getMethodListDto: GetMethodListDto,
  ): Promise<any> {
    return await this.getMethodListUseCase.execute(getMethodListDto);
  }
}
