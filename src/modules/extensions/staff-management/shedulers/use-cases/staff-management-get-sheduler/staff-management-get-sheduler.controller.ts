import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UnprocessableEntityException,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Sheduler } from 'src/modules/core/shedulers/entities/shedulers.entity';
import { GetShedulerDto } from 'src/modules/core/shedulers/use-cases/get-sheduler/get-sheduler.dto';
import { GetShedulerUseCase } from 'src/modules/core/shedulers/use-cases/get-sheduler/get-sheduler.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGetShedulerController {
  constructor(private readonly getShedulerUseCase: GetShedulerUseCase) {}

  @Get('extensions/staff-management/shedulers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management sheduler by id',
  })
  async getStaffManagementShedulerById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<GetShedulerDto, 'id'>,
  ): Promise<CommonSingleResponseDto<Sheduler>> {
    const response = await this.getShedulerUseCase.execute({
      ...(query as any),
      id,
    });

    if (
      response.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Sheduler does not belong to Staff Management extension.',
      );
    }

    return response as CommonSingleResponseDto<Sheduler>;
  }
}
