import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutSpaceUseCase } from './put-space.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { PutSpaceDto } from './put-space.dto';
import { Space } from '../../entities/space.entity';

@SwaggerDecorator('Core - Space')
@Controller()
export class PutSpaceController {
  constructor(private readonly putSpaceUseCase: PutSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/spaces/:id')
  async putSpaceById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putSpaceDto: PutSpaceDto,
  ): Promise<Space> {
    putSpaceDto.id = id;
    return await this.putSpaceUseCase.execute(putSpaceDto);
  }
}
