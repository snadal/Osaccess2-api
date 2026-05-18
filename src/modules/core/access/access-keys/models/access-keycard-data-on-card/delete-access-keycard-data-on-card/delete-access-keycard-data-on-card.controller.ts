import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteAccessKeycardDataOnCardDto } from './delete-access-keycard-data-on-card.dto';
import { DeleteAccessKeycardDataOnCardUseCase } from './delete-access-keycard-data-on-card.use-case';

@SwaggerDecorator('Core - AccessKeys - AccessKeycard Data On Card')
@Controller()
export class DeleteAccessKeycardDataOnCardController {
  constructor(
    private readonly deleteAccessKeycardDataOnCardUseCase: DeleteAccessKeycardDataOnCardUseCase,
  ) {}

  @Delete('access-keys/access-keycard-data-on-card/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete access-keycard data on card by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessKeycardDataOnCard(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteAccessKeycardDataOnCardDto: DeleteAccessKeycardDataOnCardDto = {
      id,
    };
    return await this.deleteAccessKeycardDataOnCardUseCase.execute(
      deleteAccessKeycardDataOnCardDto,
    );
  }
}
