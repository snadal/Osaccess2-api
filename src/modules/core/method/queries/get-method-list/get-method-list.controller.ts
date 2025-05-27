import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetMethodListUseCase } from './get-method-list.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetMethodListDto } from './get-method-list.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Methods')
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
