import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetSubSpaceListDto } from './get-sub-space-list.dto';
import { GetSubSpaceListUseCase } from './get-sub-space-list.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
  @Get('spaces/:id/sub-spaces')
  async getSubSpaceListBySpace(
    @Param('id') spaceId: number,
    @Query() getSubSpaceListDto: GetSubSpaceListDto,
  ): Promise<any> {
    getSubSpaceListDto.spaceIds = [spaceId];
    return await this.getSubSpaceListUseCase.execute(getSubSpaceListDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('sub-spaces')
  async getSubSpaceList(
    @Query() getSubSpaceListDto: GetSubSpaceListDto,
  ): Promise<any> {
    return await this.getSubSpaceListUseCase.execute(getSubSpaceListDto);
  }
}
