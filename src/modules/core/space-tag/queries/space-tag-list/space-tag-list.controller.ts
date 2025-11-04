import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetSpaceTagListDto } from 'src/modules/core/space-tag/queries/space-tag-list/space-tag-list.dto';
import { GetSpaceTagListUseCase } from 'src/modules/core/space-tag/queries/space-tag-list/space-tag-list.user-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@Controller()
export class SpaceTagListController {
  constructor(
    private readonly getSpaceTagListUseCase: GetSpaceTagListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/space-tags')
  async getSpaceTagList(@Query() query: GetSpaceTagListDto): Promise<any> {
    return this.getSpaceTagListUseCase.execute(query);
  }
}
