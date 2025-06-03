import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetSubSpaceDto } from './get-sub-space.dto';
import { GetSubSpaceUseCase } from './get-sub-space.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

/**
 * Future mixed endpoint routes:
 * GET spaces/:spaceId/sub-spaces/:subSpaceId
 */

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class GetSubSpaceController {
  constructor(private readonly getSubSpaceUseCase: GetSubSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('sub-spaces/:id')
  async getSubSpaceById(
    @Param('id') id: number,
    @Query() getSubSpaceDto: GetSubSpaceDto,
  ): Promise<any> {
    getSubSpaceDto.id = id;
    return await this.getSubSpaceUseCase.execute(getSubSpaceDto);
  }
}
