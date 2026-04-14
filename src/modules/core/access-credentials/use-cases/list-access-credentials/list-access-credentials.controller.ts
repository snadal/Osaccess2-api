import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { AccessCredential } from '../../entities/access-credential.entity';
import { ListAccessCredentialsDto } from './list-access-credentials.dto';
import { ListAccessCredentialsUseCase } from './list-access-credentials.use-case';

@SwaggerDecorator('Core - AccessCredentials')
@Controller()
export class ListAccessCredentialsController {
  constructor(
    private readonly listAccessCredentialsUseCase: ListAccessCredentialsUseCase,
  ) {}

  @Get('access-credentials')
  @Version('1')
  @ApiOperation({
    summary: 'List access-credentials',
  })
  async listAccessCredentials(
    @Query() listAccessCredentialsDto: ListAccessCredentialsDto,
  ): Promise<CommonListResponseDto<AccessCredential>> {
    return await this.listAccessCredentialsUseCase.execute(
      listAccessCredentialsDto,
    );
  }
}
