import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Method } from '../../entities/method.entity';
import { CreatePasscodeDto } from './create-passcode.dto';
import { CreatePasscodeUseCase } from './create-passcode.use-case';

@SwaggerDecorator('Core - Methods')
@Controller()
export class CreatePasscodeController {
  constructor(private readonly createPasscodeUseCase: CreatePasscodeUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('method/:id/passcode')
  @Version('1')
  @ApiOperation({
    summary: 'Create passcode for method by ID',
  })
  async createPasscode(
    @Param('id', ParseIntPipe) id: number,
    @Body() createPasscodeDto?: Partial<CreatePasscodeDto>,
  ): Promise<CommonSingleResponseDto<Method>> {
    const dto: CreatePasscodeDto = {
      methodId: id,
      value: createPasscodeDto?.value,
    };
    return await this.createPasscodeUseCase.execute(dto);
  }
}
