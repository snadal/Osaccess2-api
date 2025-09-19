import { Controller, Delete, Body } from '@nestjs/common';
import { DeleteEncoderDto } from './delete-encoder.dto';
import { DeleteEncoderUseCase } from './delete-encoder.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

@SwaggerDecorator('Core - Encoder')
@Controller()
export class DeleteEncoderController {
  constructor(private readonly deleteEncoderUseCase: DeleteEncoderUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ADMIN)
  @Delete('v1/encoder')
  async deleteEncoder(@Body() deleteEncoderDto: DeleteEncoderDto): Promise<any> {
    return await this.deleteEncoderUseCase.execute(deleteEncoderDto);
  }
}
