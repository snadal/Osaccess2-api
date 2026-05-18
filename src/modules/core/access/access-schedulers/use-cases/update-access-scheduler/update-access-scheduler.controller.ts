import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessScheduler } from '../../entities/access-scheduler.entity';
import { UpdateAccessSchedulerDto } from './update-access-scheduler.dto';
import { UpdateAccessSchedulerUseCase } from './update-access-scheduler.use-case';

@SwaggerDecorator('Core - Access schedulers')
@Controller()
export class UpdateAccessSchedulerController {
  constructor(
    private readonly updateAccessSchedulerUseCase: UpdateAccessSchedulerUseCase,
  ) {}

  @Put('access-schedulers/:id')
  @Version('1')
  @RequireRights('staff.accessSchedulers.update')
  @ApiOperation({
    summary: 'Update access scheduler by ID',
  })
  async updateAccessSchedulerById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAccessSchedulerDto: UpdateAccessSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    updateAccessSchedulerDto.id = id;
    return await this.updateAccessSchedulerUseCase.execute(
      updateAccessSchedulerDto,
    );
  }
}
