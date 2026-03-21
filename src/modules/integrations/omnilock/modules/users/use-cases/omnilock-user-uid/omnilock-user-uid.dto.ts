import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockUserUidDto {
  @ApiPropertyOptional({
    description: 'Omnilock client ID',
  })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({
    description: 'Omnilock client secret',
  })
  @IsOptional()
  @IsString()
  clientSecret?: string;

  @ApiPropertyOptional({
    description: 'Omnilock token',
  })
  @IsOptional()
  @IsString()
  token?: string;
}

export interface OmnilockUserUidResponseDto
  extends OmnilockHttpClientResponseDto {
  uid?: string;
}

// Success response example:
/*
{
  "uid": "1234567890"
}
*/
