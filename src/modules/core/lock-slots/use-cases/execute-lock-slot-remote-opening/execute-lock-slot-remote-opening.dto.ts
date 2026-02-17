import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional } from 'class-validator';

export class ExecuteLockSlotRemoteOpeningDto {
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number; // Lock slot ID from path params (assigned in controller)

  /** When set (e.g. from hotel-management guest flow), use this user's Omnilock credentials instead of request.user */
  @ApiPropertyOptional({
    type: Number,
    description:
      'User ID whose Omnilock credentials to use (e.g. permission owner in guest remote opening)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  userId?: number;

  /**
   * When true, use tenant Omnilock credentials for unlock (e.g. hotel remote opening by reservation code).
   * Authorization (code + lock slot in reservation) must be done by the caller.
   */
  @ApiPropertyOptional({
    type: Boolean,
    description:
      'Use tenant (hotel) Omnilock credentials for unlock instead of user credentials; used when guest has no Omnilock permission (e.g. hotel remote opening by code).',
  })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  useTenantCredentials?: boolean;
}
