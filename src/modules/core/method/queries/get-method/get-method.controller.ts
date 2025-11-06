import { Controller, Get, Param, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetMethodDto } from 'src/modules/core/method/queries/get-method/get-method.dto';
import { GetMethodUseCase } from 'src/modules/core/method/queries/get-method/get-method.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Core - Methods')
@Controller()
export class GetMethodController {
  constructor(private readonly getMethodUseCase: GetMethodUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/methods/:id')
  async getMethodById(
    @Param('id') id: number,
    @Query() getMethodDto: GetMethodDto,
  ): Promise<any> {
    getMethodDto.id = id;
    return await this.getMethodUseCase.execute(getMethodDto);
  }
}
