import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetKeyListDto } from './get-key-list.dto';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetKeyListUseCase } from './get-key-list.user-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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

  @UseGuards(JwtAuthGuard)
  @Get('keys')
  async getKeyListById(@Query() getKeyListDto: GetKeyListDto): Promise<any> {
    return await this.getKeyListUseCase.execute(getKeyListDto);
  }
}
