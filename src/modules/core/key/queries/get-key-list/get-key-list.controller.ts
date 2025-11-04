import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetKeyListDto } from 'src/modules/core/key/queries/get-key-list/get-key-list.dto';
import { GetKeyListUseCase } from 'src/modules/core/key/queries/get-key-list/get-key-list.user-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

/**
 * To implement:
 * GET /users/:userId/keys
 * GET /spaces/:spaceId/keys
 * GET /sub-spaces/:subSpaceId/keys
 * GET /lock-slots/:lockSlotId/keys
 */

@SwaggerDecorator('Core - Keys')
@Controller()
export class GetKeyListController {
  constructor(private readonly getKeyListUseCase: GetKeyListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/keys')
  async getKeyListById(@Query() getKeyListDto: GetKeyListDto): Promise<any> {
    return await this.getKeyListUseCase.execute(getKeyListDto);
  }
}
