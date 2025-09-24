import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetSpaceDto } from './get-space.dto';
import { GetSpaceUseCase } from './get-space.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
