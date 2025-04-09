import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { GetPermissionDto } from './get-permission.dto';
import { GetPermissionUseCase } from './get-permission.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - Permissions')
@Controller('permissions')
export class GetPermissionController {
  constructor(private readonly getPermissionUseCase: GetPermissionUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getPermissionById(
    @Param('id') id: string,
    @Query() getPermissionDto: GetPermissionDto,
  ): Promise<any> {
    getPermissionDto.id = id;
    return await this.getPermissionUseCase.execute(getPermissionDto);
  }
}
