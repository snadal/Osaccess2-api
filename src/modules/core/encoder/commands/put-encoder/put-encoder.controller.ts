import {
  Body,
  Controller,
  Param,
  Put,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PutEncoderUseCase } from './put-encoder.use-case';
import { PutEncoderDto } from './put-encoder.dto';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
