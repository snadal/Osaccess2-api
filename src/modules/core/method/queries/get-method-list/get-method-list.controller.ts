import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';

import { GetMethodUseCase } from './get-method-list.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetMethodDto } from './get-method-list.dto';

@Controller('methods')
export class GetMethodController {
  constructor(private readonly getMethodUseCase: GetMethodUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getMethodList(@Query() getMethodDto: GetMethodDto): Promise<any> {
    return await this.getMethodUseCase.execute(getMethodDto);
  }
}
