import { Controller, Delete, Param, Body } from '@nestjs/common';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteKeyDto } from './delete-key.dto';
import { DeleteKeyUseCase } from './delete-key.use-case';

@SwaggerDecorator('Core - Keys')
@Controller()
export class DeleteKeyController {
  constructor(private readonly deleteKeyUseCase: DeleteKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/keys/:id')
  async deleteKey(
    @Param('id') id: string,
    @Body() deleteKeyDto: DeleteKeyDto,
  ): Promise<{ message: string }> {
    deleteKeyDto.id = parseInt(id);
    return await this.deleteKeyUseCase.execute(deleteKeyDto);
  }
}
