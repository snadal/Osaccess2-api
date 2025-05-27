import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetPermissionDto } from './get-permission.dto';
import { GetPermissionUseCase } from './get-permission.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class GetPermissionController {
  constructor(private readonly getPermissionUseCase: GetPermissionUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get('permissions/:id')
  async getPermissionById(
    @Param('id') id: string,
    @Query() getPermissionDto: GetPermissionDto,
  ): Promise<any> {
    getPermissionDto.id = parseInt(id);
    return await this.getPermissionUseCase.execute(getPermissionDto);
  }
}
