import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetOmnilockCredentialsDto } from './get-omnilock-credentials.dto';
import { GetOmnilockCredentialsUseCase } from './get-omnilock-credentials.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Services - Omnilock - Manager')
@Controller('services/omnilock/credentials')
export class GetOmnilockCredentialsController {
  constructor(
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get()
  async getCredentials(
    @Query() getOmnilockCredentialsDto: GetOmnilockCredentialsDto,
  ): Promise<any> {
    return this.getOmnilockCredentialsUseCase.execute(
      getOmnilockCredentialsDto,
    );
  }
}

