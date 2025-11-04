import { Controller, Get, Param, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetSubSpaceListDto } from 'src/modules/core/sub-space/queries/get-sub-space-list/get-sub-space-list.dto';
import { GetSubSpaceListUseCase } from 'src/modules/core/sub-space/queries/get-sub-space-list/get-sub-space-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

/**
 * Future mixed endpoint routes:
 * GET spaces/:spaceId/sub-spaces
 */

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class GetSubSpaceListController {
  constructor(
    private readonly getSubSpaceListUseCase: GetSubSpaceListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/spaces/:id/sub-spaces')
  async getSubSpaceListBySpace(
    @Param('id') spaceId: number,
    @Query() getSubSpaceListDto: GetSubSpaceListDto,
  ): Promise<any> {
    getSubSpaceListDto.spaceIds = [spaceId];
    return await this.getSubSpaceListUseCase.execute(getSubSpaceListDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/sub-spaces')
  async getSubSpaceList(
    @Query() getSubSpaceListDto: GetSubSpaceListDto,
  ): Promise<any> {
    return await this.getSubSpaceListUseCase.execute(getSubSpaceListDto);
  }
}
