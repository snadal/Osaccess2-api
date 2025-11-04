import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutSpaceDto } from 'src/modules/core/space/commands/put-space/put-space.dto';
import { PutSpaceUseCase } from 'src/modules/core/space/commands/put-space/put-space.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class PutSpaceController {
  constructor(private readonly putSpaceUseCase: PutSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/spaces/:id')
  async putSpaceById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putSpaceDto: PutSpaceDto,
  ): Promise<any> {
    putSpaceDto.id = id;
    return await this.putSpaceUseCase.execute(putSpaceDto);
  }
}
