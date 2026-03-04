import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Role } from 'src/modules/core/roles/entities/roles.entity';
import { CreateRoleDto } from 'src/modules/core/roles/use-cases/create-role/create-role.dto';
import { CreateRoleUseCase } from 'src/modules/core/roles/use-cases/create-role/create-role.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreateRoleController {
  constructor(
    private readonly createRoleUseCase: CreateRoleUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  @Post('extensions/staff-management/roles')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management role',
  })
  @HttpCode(HttpStatus.CREATED)
  async createStaffManagementRole(
    @Body() dto: CreateRoleDto,
  ): Promise<CommonSingleResponseDto<Role>> {
    const baseResponse = await this.createRoleUseCase.execute(dto);
    const role = baseResponse.data;

    const roleRepository: Repository<Role> =
      await this.repositoryService.getRepository(Role);

    role.extension = EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT;

    const updatedRole = await RepositoryUtils.save({
      repository: roleRepository,
      entity: role,
      operation: 'updating',
      logger: this.logger,
    });

    return { data: updatedRole };
  }
}
