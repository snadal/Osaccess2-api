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
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteGatewaySlotUseCase } from './delete-gateway-slot.use-case';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class DeleteGatewaySlotController {
  constructor(
    private readonly deleteGatewaySlotUseCase: DeleteGatewaySlotUseCase,
  ) {}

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
