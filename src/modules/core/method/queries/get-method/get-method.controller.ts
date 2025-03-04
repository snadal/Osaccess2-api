import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetMethodDto } from './get-method.dto';
import { GetMethodUseCase } from './get-method.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';

@Controller('methods')
export class GetMethodController {
  constructor(private readonly getMethodUseCase: GetMethodUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getMethodById(
    @Param('id') id: string,
    @Query() getMethodDto: GetMethodDto,
  ): Promise<any> {
    getMethodDto.id = id;
    return await this.getMethodUseCase.execute(getMethodDto);
  }
}
