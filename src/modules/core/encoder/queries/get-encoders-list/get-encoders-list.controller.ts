import { Controller, Get, Query } from '@nestjs/common';

import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetEncoderListUseCase } from './get-encoders-list.use-case';
import { GetEncoderListDto } from './get-encoders-list.dto';

@SwaggerDecorator('Core - Encoder')
@Controller()
export class GetEncoderListController {
  constructor(private readonly getEncoderListUseCase: GetEncoderListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/encoders')
  async getEncoders(
    @Query() getEncoderListDto: GetEncoderListDto,
  ): Promise<any> {
    return await this.getEncoderListUseCase.execute(getEncoderListDto);
  }
}
