import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutSubSpaceDto } from 'src/modules/core/sub-space/commands/put-sub-space/put-sub-space.dto';
import { PutSubSpaceUseCase } from 'src/modules/core/sub-space/commands/put-sub-space/put-sub-space.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class PutSubSpaceController {
  constructor(private readonly putSubSpaceUseCase: PutSubSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/sub-spaces/:id')
  async putSubSpaceById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putSubSpaceDto: PutSubSpaceDto,
  ): Promise<any> {
    putSubSpaceDto.id = id;
    return await this.putSubSpaceUseCase.execute(putSubSpaceDto);
  }
}
