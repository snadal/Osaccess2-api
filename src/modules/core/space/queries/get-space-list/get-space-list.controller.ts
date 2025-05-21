import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetSpaceListDto } from './get-space-list.dto';
import { GetSpaceListUseCase } from './get-space-list.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

/**
 * Future mixed endpoint routes:
 * GET blocks/:blockId/spaces
 */

@SwaggerDecorator('Core - Spaces')
@Controller()
export class GetSpaceListController {
  constructor(private readonly getSpaceListUseCase: GetSpaceListUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get('spaces')
  async getSpaceList(@Query() getSpaceListDto: GetSpaceListDto): Promise<any> {
    return await this.getSpaceListUseCase.execute(getSpaceListDto);
  }
}
