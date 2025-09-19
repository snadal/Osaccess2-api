import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetEncoderDto } from './get-encoder.dto';
import { GetEncoderUseCase } from './get-encoder.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Encoder')
@Controller()
export class GetEncoderController {
  constructor(private readonly getEncoderUseCase: GetEncoderUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/encoder/:id')
  async getEncoder(
    @Param('id') id: string,
    @Query('fields') fields?: string,
  ): Promise<any> {
    const getEncoderDto: GetEncoderDto = {
      id: parseInt(id),
      fields: fields ? fields.split(',') : undefined,
    };

    return await this.getEncoderUseCase.execute(getEncoderDto);
  }
}
