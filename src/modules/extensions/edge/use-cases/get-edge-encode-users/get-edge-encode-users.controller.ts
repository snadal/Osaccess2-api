import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation, ApiSecurity } from '@nestjs/swagger';
import { ApiKey } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  EdgeEncodeUsersPayload,
  GetEdgeEncodeUsersUseCase,
} from './get-edge-encode-users.use-case';

@SwaggerDecorator('Extensions - Edge')
@Controller()
export class GetEdgeEncodeUsersController {
  constructor(
    private readonly getEdgeEncodeUsersUseCase: GetEdgeEncodeUsersUseCase,
  ) {}

  @ApiKey()
  @ApiSecurity('x-api-key')
  @Get('extensions/edge/encode-users')
  @Version('1')
  @ApiOperation({
    summary: 'List staff who can record a check-in, with their bcrypt password hash',
    description:
      'Auth: x-api-key only, plus x-tenant-id. A normal session token is refused. The API key user must be able to create a check-in. Edge stores the hashes locally so those users can sign in without internet, including people who have never signed in on that PC. The hash is bcrypt, never the plaintext password.',
  })
  async getEdgeEncodeUsers(): Promise<EdgeEncodeUsersPayload> {
    return await this.getEdgeEncodeUsersUseCase.execute();
  }
}
