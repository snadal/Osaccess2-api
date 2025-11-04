import { Controller, Get, Param, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetSpaceDto } from 'src/modules/core/space/queries/get-space/get-space.dto';
import { GetSpaceUseCase } from 'src/modules/core/space/queries/get-space/get-space.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class GetSpaceController {
  constructor(private readonly getSpaceUseCase: GetSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/spaces/:id')
  async getSpaceById(
    @Param('id') id: number,
    @Query() getSpaceDto: GetSpaceDto,
  ): Promise<any> {
    getSpaceDto.id = id;
    return await this.getSpaceUseCase.execute(getSpaceDto);
  }
}
