import { Controller, Delete, Param, ParseIntPipe } from '@nestjs/common';
import { DeleteEncoderUseCase } from './delete-encoder.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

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
