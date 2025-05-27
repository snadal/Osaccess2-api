import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetSpaceDto } from './get-space.dto';
import { GetSpaceUseCase } from './get-space.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class GetSpaceController {
  constructor(private readonly getSpaceUseCase: GetSpaceUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get('spaces/:id')
  async getSpaceById(
    @Param('id') id: number,
    @Query() getSpaceDto: GetSpaceDto,
  ): Promise<any> {
    getSpaceDto.id = id;
    return await this.getSpaceUseCase.execute(getSpaceDto);
  }
}
