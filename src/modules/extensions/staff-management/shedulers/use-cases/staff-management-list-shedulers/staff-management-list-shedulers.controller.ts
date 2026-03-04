import { Controller, Get, Query, Version } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Sheduler } from 'src/modules/core/shedulers/entities/shedulers.entity';
import { ListShedulersDto } from 'src/modules/core/shedulers/use-cases/list-shedulers/list-shedulers.dto';
import { ListShedulersUseCase } from 'src/modules/core/shedulers/use-cases/list-shedulers/list-shedulers.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListShedulersController {
  constructor(private readonly listShedulersUseCase: ListShedulersUseCase) {}

  @Get('extensions/staff-management/shedulers')
  @Version('1')
  async listStaffManagementShedulers(
    @Query() dto: ListShedulersDto,
  ): Promise<CommonListResponseDto<Sheduler>> {
    const response = await this.listShedulersUseCase.execute({
      ...(dto as any),
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });

    return response;
  }
}
