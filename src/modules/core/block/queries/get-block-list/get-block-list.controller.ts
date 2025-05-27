import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetBlockListDto } from './get-block-list.dto';
import { GetBlockListUseCase } from './get-block-list.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Blocks')
@Controller()
export class GetBlockListController {
  constructor(private readonly getBlockListUseCase: GetBlockListUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get('blocks')
  async getBlockList(@Query() getBlockListDto: GetBlockListDto): Promise<any> {
    return await this.getBlockListUseCase.execute(getBlockListDto);
  }
}
