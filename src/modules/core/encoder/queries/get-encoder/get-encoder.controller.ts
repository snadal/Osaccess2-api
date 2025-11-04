import { Controller, Get, Param, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetEncoderDto } from 'src/modules/core/encoder/queries/get-encoder/get-encoder.dto';
import { GetEncoderUseCase } from 'src/modules/core/encoder/queries/get-encoder/get-encoder.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Encoder')
@Controller()
export class GetEncoderController {
  constructor(private readonly getEncoderUseCase: GetEncoderUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/encoders/:id')
  async getEncoder(
    @Param('id') id: number,
    @Query() getEncoderDto: GetEncoderDto,
  ): Promise<any> {
    getEncoderDto.id = id;
    return await this.getEncoderUseCase.execute(getEncoderDto);
  }
}
