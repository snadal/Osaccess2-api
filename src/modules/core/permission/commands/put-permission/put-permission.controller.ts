import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutPermissionUseCase } from './put-permission.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { PutPermissionDto } from './put-permission.dto';
import { Permission } from '../../entities/permission.entity';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class PutPermissionController {
  constructor(private readonly putPermissionUseCase: PutPermissionUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/permissions/:id')
  async putPermissionById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putPermissionDto: PutPermissionDto,
  ): Promise<Permission> {
    putPermissionDto.id = id;
    return await this.putPermissionUseCase.execute(putPermissionDto);
  }
}
