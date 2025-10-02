import { Controller, Delete, Param } from '@nestjs/common';
import { DeleteMethodUseCase } from './delete-method.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Methods')
@Controller()
export class DeleteMethodController {
  constructor(private readonly deleteMethodUseCase: DeleteMethodUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/methods/:id')
  async deleteMethod(@Param('id') id: string): Promise<{ message: string }> {
    const deleteMethodDto = { id: parseInt(id) };
    return await this.deleteMethodUseCase.execute(deleteMethodDto);
  }
}
