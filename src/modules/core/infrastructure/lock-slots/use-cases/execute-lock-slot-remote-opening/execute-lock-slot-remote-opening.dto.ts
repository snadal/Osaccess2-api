import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';

export class ExecuteLockSlotRemoteOpeningDto {
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number; // Lock slot ID from path params (assigned in controller)

  /** When set (e.g. from hotel-management guest flow), use this user's Omnilock accessCredentials instead of request.user */
  @ApiPropertyOptional({
    type: Number,
    description:
      'User ID whose Omnilock access-credentials to use (e.g. access-policy owner in guest remote opening)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  userId?: number;
}
