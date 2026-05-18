import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CreateAccessKeycardDataOnCardDto } from './create-access-keycard-data-on-card.dto';
import { CreateAccessKeycardDataOnCardUseCase } from './create-access-keycard-data-on-card.use-case';

@SwaggerDecorator('Core - AccessKeys - AccessKeycard Data On Card')
@Controller()
export class CreateAccessKeycardDataOnCardController {
  constructor(
    private readonly createAccessKeycardDataOnCardUseCase: CreateAccessKeycardDataOnCardUseCase,
  ) {}

  @Post('access-keys/access-keycard-data-on-card')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create AccessKeycard Data On Card',
    description:
      'Generates UPSM params to write access-keycard data on a physical IC card',
  })
  async createAccessKeycardDataOnCard(
    @Body() createAccessKeycardDataOnCardDto: CreateAccessKeycardDataOnCardDto,
  ): Promise<any> {
    return await this.createAccessKeycardDataOnCardUseCase.execute(
      createAccessKeycardDataOnCardDto,
    );
  }
}
