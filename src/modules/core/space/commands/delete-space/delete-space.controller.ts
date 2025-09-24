import { Controller, Delete, Param, Body } from '@nestjs/common';
import { DeleteSpaceDto } from './delete-space.dto';
import { DeleteSpaceUseCase } from './delete-space.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class DeleteSpaceController {
  constructor(private readonly deleteSpaceUseCase: DeleteSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/spaces/:id')
  async deleteSpace(
    @Param('id') id: string,
    @Body() deleteSpaceDto: DeleteSpaceDto,
  ): Promise<{ message: string }> {
    deleteSpaceDto.id = parseInt(id);
    return await this.deleteSpaceUseCase.execute(deleteSpaceDto);
  }
}
