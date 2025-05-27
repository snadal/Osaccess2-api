import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetSubSpaceDto } from './get-sub-space.dto';
import { GetSubSpaceUseCase } from './get-sub-space.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

/**
 * Future mixed endpoint routes:
 * GET spaces/:spaceId/sub-spaces/:subSpaceId
 */

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class GetSubSpaceController {
  constructor(private readonly getSubSpaceUseCase: GetSubSpaceUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get('sub-spaces/:id')
  async getSubSpaceById(
    @Param('id') id: number,
    @Query() getSubSpaceDto: GetSubSpaceDto,
  ): Promise<any> {
    getSubSpaceDto.id = id;
    return await this.getSubSpaceUseCase.execute(getSubSpaceDto);
  }
}
