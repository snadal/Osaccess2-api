import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetSpaceListDto } from './get-space-list.dto';
import { GetSpaceListUseCase } from './get-space-list.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';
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

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('spaces')
  async getSpaceList(@Query() getSpaceListDto: GetSpaceListDto): Promise<any> {
    return await this.getSpaceListUseCase.execute(getSpaceListDto);
  }
}
