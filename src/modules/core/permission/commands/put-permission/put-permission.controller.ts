import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutPermissionDto } from 'src/modules/core/permission/commands/put-permission/put-permission.dto';
import { PutPermissionUseCase } from 'src/modules/core/permission/commands/put-permission/put-permission.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class PutPermissionController {
  constructor(private readonly putPermissionUseCase: PutPermissionUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/permissions/:id')
  async putPermissionById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putPermissionDto: PutPermissionDto,
  ): Promise<any> {
    putPermissionDto.id = id;
    return await this.putPermissionUseCase.execute(putPermissionDto);
  }
}
