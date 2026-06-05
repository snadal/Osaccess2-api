import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateLockSlotDto {
  @ApiProperty({ type: Number, example: 1 })
  @Type(() => Number)
  @IsNumber()
  subSpaceId: number;

  @ApiPropertyOptional({ type: String, example: 'Main Entrance' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    type: Number,
    example: 5,
    description: 'Auto lock time in seconds',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  autoLockTime?: number;

  @ApiPropertyOptional({ type: Boolean, example: false })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  hasSound?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    example: false,
    description: 'Security device (e.g. safe / strongbox)',
  })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  isSecurityDevice?: boolean;

  @ApiPropertyOptional({ type: Boolean, example: false })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  hasClockwiseOpening?: boolean;

  @ApiPropertyOptional({ type: Boolean, example: true })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  canGuestSkipPrivacyLock?: boolean;
}
