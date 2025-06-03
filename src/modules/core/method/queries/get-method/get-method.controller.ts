import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetMethodDto } from './get-method.dto';
import { GetMethodUseCase } from './get-method.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Methods')
@Controller()
export class GetMethodController {
  constructor(private readonly getMethodUseCase: GetMethodUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('methods/:id')
  async getMethodById(
    @Param('id') id: number,
    @Query() getMethodDto: GetMethodDto,
  ): Promise<any> {
    getMethodDto.id = id;
    return await this.getMethodUseCase.execute(getMethodDto);
  }
}
