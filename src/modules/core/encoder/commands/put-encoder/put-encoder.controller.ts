import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
} from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutEncoderDto } from 'src/modules/core/encoder/commands/put-encoder/put-encoder.dto';
import { PutEncoderUseCase } from 'src/modules/core/encoder/commands/put-encoder/put-encoder.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Encoder')
@Controller()
export class PutEncoderController {
  constructor(private readonly putEncoderUseCase: PutEncoderUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ADMIN)
  @Put('v1/encoders/:id')
  @HttpCode(HttpStatus.OK)
  async putEncoderById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putEncoderDto: PutEncoderDto,
  ): Promise<any> {
    putEncoderDto.id = id;
    return await this.putEncoderUseCase.execute(putEncoderDto);
  }
}
