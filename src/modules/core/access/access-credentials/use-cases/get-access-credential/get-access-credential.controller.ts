import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessCredential } from '../../entities/access-credential.entity';
import { GetAccessCredentialDto } from './get-access-credential.dto';
import { GetAccessCredentialUseCase } from './get-access-credential.use-case';

@SwaggerDecorator('Core - AccessCredentials')
@Controller()
export class GetAccessCredentialController {
  constructor(
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
  ) {}

  @Get('access-credentials/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get access-credential by ID',
  })
  async getAccessCredentialById(
    @Param('id') id: number,
    @Query() getAccessCredentialDto: GetAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    getAccessCredentialDto.id = Number(id);
    return await this.getAccessCredentialUseCase.execute(
      getAccessCredentialDto,
    );
  }
}
