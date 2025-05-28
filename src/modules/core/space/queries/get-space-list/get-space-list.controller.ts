import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetSpaceListDto } from './get-space-list.dto';
import { GetSpaceListUseCase } from './get-space-list.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { API_USER_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';

/**
 * Future mixed endpoint routes:
 * GET blocks/:blockId/spaces
 */

@ApiTags('Core - Spaces')
@Controller()
export class GetSpaceListController {
  constructor(private readonly getSpaceListUseCase: GetSpaceListUseCase) {}

  @Roles(API_USER_ROLE_ENUM.ANY)
  @Get('spaces')
  async getSpaceList(@Query() getSpaceListDto: GetSpaceListDto): Promise<any> {
    return await this.getSpaceListUseCase.execute(getSpaceListDto);
  }
}
