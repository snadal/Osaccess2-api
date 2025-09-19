import { Controller, Put, Body } from '@nestjs/common';
import { PutEncoderDto } from './put-encoder.dto';
import { PutEncoderUseCase } from './put-encoder.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

@SwaggerDecorator('Core - Encoder')
@Controller()
export class PutEncoderController {
  constructor(private readonly putEncoderUseCase: PutEncoderUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ADMIN)
  @Put('v1/encoder')
  async putEncoder(@Body() putEncoderDto: PutEncoderDto): Promise<any> {
    return await this.putEncoderUseCase.execute(putEncoderDto);
  }
}
