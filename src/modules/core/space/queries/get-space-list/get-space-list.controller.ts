import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetSpaceListDto } from 'src/modules/core/space/queries/get-space-list/get-space-list.dto';
import { GetSpaceListUseCase } from 'src/modules/core/space/queries/get-space-list/get-space-list.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

/**
 * Future mixed endpoint routes:
 * GET floors/:floorId/spaces
 */

@SwaggerDecorator('Core - Spaces')
@Controller()
export class GetSpaceListController {
  constructor(private readonly getSpaceListUseCase: GetSpaceListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/spaces')
  async getSpaceList(@Query() getSpaceListDto: GetSpaceListDto): Promise<any> {
    return await this.getSpaceListUseCase.execute(getSpaceListDto);
  }
}
