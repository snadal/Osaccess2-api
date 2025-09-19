import { Controller, Get, Query } from '@nestjs/common';
import { GetEncodersDto } from './get-encoders.dto';
import { GetEncodersUseCase } from './get-encoders.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Encoder')
@Controller()
export class GetEncodersController {
  constructor(private readonly getEncodersUseCase: GetEncodersUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/encoders')
  async getEncoders(@Query() query: any): Promise<any> {
    const getEncodersDto: GetEncodersDto = {
      fields: query.fields ? query.fields.split(',') : undefined,
      type: query.type,
      name: query.name,
      isACR: query.isACR,
      isActive: query.isActive,
      limit: query.limit ? parseInt(query.limit) : undefined,
      offset: query.offset ? parseInt(query.offset) : undefined,
    };

    return await this.getEncodersUseCase.execute(getEncodersDto);
  }
}
