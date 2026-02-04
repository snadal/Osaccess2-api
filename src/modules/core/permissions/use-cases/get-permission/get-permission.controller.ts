import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Permission } from '../../entities/permission.entity';
import { GetPermissionDto } from './get-permission.dto';
import { GetPermissionUseCase } from './get-permission.use-case';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class GetPermissionController {
  constructor(private readonly getPermissionUseCase: GetPermissionUseCase) {}

  @Get('permissions/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get a permission by ID',
  })
  async getPermissionById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getPermissionDto: GetPermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    getPermissionDto.id = id;
    return await this.getPermissionUseCase.execute(getPermissionDto);
  }
}
