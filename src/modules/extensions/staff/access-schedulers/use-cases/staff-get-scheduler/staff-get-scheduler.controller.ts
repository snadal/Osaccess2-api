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
import { AccessScheduler } from 'src/modules/core/access/access-schedulers/entities/schedulers.entity';
import { GetSchedulerDto } from 'src/modules/core/access/access-schedulers/use-cases/get-scheduler/get-scheduler.dto';
import { GetSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/get-scheduler/get-scheduler.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffGetSchedulerController {
  constructor(private readonly getSchedulerUseCase: GetSchedulerUseCase) {}

  @Get('extensions/staff/schedulers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management scheduler by id',
  })
  async getStaffSchedulerById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<GetSchedulerDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    const response = await this.getSchedulerUseCase.execute({
      ...(query as any),
      id,
    });

    if (
      response.data.extension !==
      SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF
    ) {
      throw new UnprocessableEntityException(
        'Scheduler does not belong to Staff extension.',
      );
    }

    return response as CommonSingleResponseDto<AccessScheduler>;
  }
}
