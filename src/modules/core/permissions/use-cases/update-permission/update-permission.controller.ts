import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Permission } from '../../entities/permission.entity';
import { UpdatePermissionDto } from './update-permission.dto';
import { UpdatePermissionUseCase } from './update-permission.use-case';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class UpdatePermissionController {
  constructor(
    private readonly updatePermissionUseCase: UpdatePermissionUseCase,
  ) {}

  @Put('permissions/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update permission by id',
  })
  @HttpCode(HttpStatus.OK)
  async updatePermissionById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePermissionDto: UpdatePermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    updatePermissionDto.id = id;
    return await this.updatePermissionUseCase.execute(updatePermissionDto);
  }
}
