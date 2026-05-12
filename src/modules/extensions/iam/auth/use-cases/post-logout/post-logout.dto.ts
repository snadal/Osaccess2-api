import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class PostLogoutDto {
  @ApiPropertyOptional({
    description:
      'Bearer token to revoke during logout. Optional when token is sent via Authorization header.',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsOptional()
  @IsString()
  accessToken?: string;
}
