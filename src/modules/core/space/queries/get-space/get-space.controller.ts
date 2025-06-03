import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetSpaceDto } from './get-space.dto';
import { GetSpaceUseCase } from './get-space.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class GetSpaceController {
  constructor(private readonly getSpaceUseCase: GetSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('spaces/:id')
  async getSpaceById(
    @Param('id') id: number,
    @Query() getSpaceDto: GetSpaceDto,
  ): Promise<any> {
    getSpaceDto.id = id;
    return await this.getSpaceUseCase.execute(getSpaceDto);
  }
}
