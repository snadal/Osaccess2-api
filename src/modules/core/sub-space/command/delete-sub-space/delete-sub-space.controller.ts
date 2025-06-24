import { Controller, Delete, Param, Body } from '@nestjs/common';
import { DeleteSubSpaceDto } from './delete-sub-space.dto';
import { DeleteSubSpaceUseCase } from './delete-sub-space.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class DeleteSubSpaceController {
  constructor(private readonly deleteSubSpaceUseCase: DeleteSubSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('sub-spaces/:id')
  async deleteSubSpace(
    @Param('id') id: number,
    @Body() deleteSubSpaceDto: DeleteSubSpaceDto,
  ): Promise<{ message: string }> {
    return await this.deleteSubSpaceUseCase.execute(id, deleteSubSpaceDto);
  }
} 