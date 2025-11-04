import { Controller, Delete, Param, ParseIntPipe } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteEncoderUseCase } from 'src/modules/core/encoder/commands/delete-encoder/delete-encoder.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Encoder')
@Controller()
export class DeleteEncoderController {
  constructor(private readonly deleteEncoderUseCase: DeleteEncoderUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ADMIN)
  @Delete('v1/encoders/:id')
  async deleteEncoder(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string }> {
    return await this.deleteEncoderUseCase.execute(id);
  }
}
