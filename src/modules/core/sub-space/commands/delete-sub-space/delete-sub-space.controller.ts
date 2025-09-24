import { Controller, Delete, Param, Body } from '@nestjs/common';
import { DeleteSubSpaceDto } from './delete-sub-space.dto';
import { DeleteSubSpaceUseCase } from './delete-sub-space.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class DeleteSubSpaceController {
  constructor(private readonly deleteSubSpaceUseCase: DeleteSubSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/sub-spaces/:id')
  async deleteSubSpace(
    @Param('id') id: string,
    @Body() deleteSubSpaceDto: DeleteSubSpaceDto,
  ): Promise<{ message: string }> {
    deleteSubSpaceDto.id = parseInt(id);
    return await this.deleteSubSpaceUseCase.execute(deleteSubSpaceDto);
  }
}
