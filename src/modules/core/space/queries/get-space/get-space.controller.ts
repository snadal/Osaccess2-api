import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetSpaceDto } from './get-space.dto';
import { GetSpaceUseCase } from './get-space.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';

@Controller('spaces')
export class GetSpaceController {
  constructor(private readonly getSpaceUseCase: GetSpaceUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getSpaceById(
    @Param('id') id: string,
    @Query() getSpaceDto: GetSpaceDto,
  ): Promise<any> {
    getSpaceDto.id = id;
    return await this.getSpaceUseCase.execute(getSpaceDto);
  }
}
