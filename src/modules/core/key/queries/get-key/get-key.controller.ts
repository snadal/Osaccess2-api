import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetKeyDto } from './get-key.dto';
import { GetKeyUseCase } from './get-key.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Keys')
@Controller()
export class GetKeyController {
  constructor(private readonly getKeyUseCase: GetKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/keys/type/passcode/value/:value')
  async getKeyByTypeAndValue(
    @Param('value') value: string,
    @Query() getKeyDto: GetKeyDto,
  ): Promise<any> {
    getKeyDto.type = METHOD_ENTITY_TYPE_ENUM.PASSCODE;
    getKeyDto.value = value;
    return await this.getKeyUseCase.execute(getKeyDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/keys/:id')
  async getKeyById(
    @Param('id') id: number,
    @Query() getKeyDto: GetKeyDto,
  ): Promise<any> {
    getKeyDto.id = id;
    return await this.getKeyUseCase.execute(getKeyDto);
  }
}
