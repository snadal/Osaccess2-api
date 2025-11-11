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
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteGatewaySlotUseCase } from './delete-gateway-slot.use-case';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class DeleteGatewaySlotController {
  constructor(
    private readonly deleteGatewaySlotUseCase: DeleteGatewaySlotUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('gateway-slots/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete gateway slot by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteGatewaySlot(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteGatewaySlotDto = { id };
    return await this.deleteGatewaySlotUseCase.execute(deleteGatewaySlotDto);
  }
}
