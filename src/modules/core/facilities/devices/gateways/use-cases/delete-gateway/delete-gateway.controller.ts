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

import { DeleteGatewayUseCase } from './delete-gateway.use-case';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class DeleteGatewayController {
  constructor(private readonly deleteGatewayUseCase: DeleteGatewayUseCase) {}

  @Delete('gateways/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete gateway by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteGateway(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteGatewayDto = { id };
    return await this.deleteGatewayUseCase.execute(deleteGatewayDto);
  }
}
