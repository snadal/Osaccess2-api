import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetEncoderListDto } from 'src/modules/core/encoder/queries/get-encoders-list/get-encoders-list.dto';
import { GetEncoderListUseCase } from 'src/modules/core/encoder/queries/get-encoders-list/get-encoders-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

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
