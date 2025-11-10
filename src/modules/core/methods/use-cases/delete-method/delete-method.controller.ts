import { Controller, Delete, Param, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteMethodDto } from './delete-method.dto';
import { DeleteMethodUseCase } from './delete-method.use-case';

@SwaggerDecorator('Core - Methods')
@Controller()
export class DeleteMethodController {
  constructor(private readonly deleteMethodUseCase: DeleteMethodUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('methods/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete method by ID',
  })
  async deleteMethod(
    @Param('id') id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteMethodDto: DeleteMethodDto = { id: Number(id) };
    return await this.deleteMethodUseCase.execute(deleteMethodDto);
  }
}
