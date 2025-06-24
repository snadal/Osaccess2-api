import { Controller, Delete, Param, Body } from '@nestjs/common';
import { DeleteBlockDto } from './delete-block.dto';
import { DeleteBlockUseCase } from './delete-block.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Blocks')
@Controller()
export class DeleteBlockController {
  constructor(private readonly deleteBlockUseCase: DeleteBlockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('blocks/:id')
  async deleteBlock(
    @Param('id') id: number,
    @Body() deleteBlockDto: DeleteBlockDto,
  ): Promise<{ message: string }> {
    deleteBlockDto.id = id;
    return await this.deleteBlockUseCase.execute(deleteBlockDto);
  }
} 