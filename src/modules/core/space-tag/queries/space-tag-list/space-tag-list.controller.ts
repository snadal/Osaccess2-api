import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { GetSpaceTagListUseCase } from './space-tag-list.user-case';
import { GetSpaceTagListDto } from './space-tag-list.dto';

@Controller()
export class SpaceTagListController {
  constructor(
    private readonly getSpaceTagListUseCase: GetSpaceTagListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('space-tags')
  async getSpaceTagList(@Query() query: GetSpaceTagListDto) {
    return this.getSpaceTagListUseCase.execute(query);
  }
}
